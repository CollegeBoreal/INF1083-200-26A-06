import { inject, Injectable } from '@angular/core';
import { Application, Dialogs, Folder, path } from '@nativescript/core';
import { AuthService } from '../auth/auth.service';
import { accountPhotosPath } from '../auth/account-storage';

class PhotoSelectionError extends Error {}

@Injectable({ providedIn: 'root' })
export class PhotosService {
  private readonly auth = inject(AuthService);
  private busy = false;
  private readonly requestCode = 8472;

  async pick(use: 'content' | 'messages' = 'content'): Promise<string | undefined> {
    const account = this.auth.account();
    if (!Application.android || this.busy || !account) return;
    this.busy = true;
    try {
      const source = await Dialogs.action('Ajouter une photo', 'Annuler', ['Appareil photo', 'Galerie']);
      if (!source || source === 'Annuler') return;
      const folder = accountPhotosPath(account.id);
      return await this.launch(source === 'Appareil photo', use === 'messages' ? path.join(folder, 'messages') : folder);
    } catch (error) {
      await Dialogs.alert(error instanceof PhotoSelectionError
        ? error.message
        : 'Impossible d’ouvrir ou de lire la photo. Vérifiez que l’image est disponible et réessayez.');
    } finally {
      this.busy = false;
    }
  }

  private launch(camera: boolean, folder: string): Promise<string | undefined> {
    const activity = Application.android.foregroundActivity;
    if (!activity) throw new PhotoSelectionError('La sélection de photo est indisponible pour le moment.');
    const context = activity.getApplicationContext();
    const directory = new java.io.File(context.getCacheDir(), 'secondmain-camera');
    let temp: java.io.File | undefined;
    if (camera) {
      directory.mkdirs();
      temp = java.io.File.createTempFile('capture-', '.jpg', directory);
    }
    let captureUri: android.net.Uri;
    const intent = new android.content.Intent(camera ? android.provider.MediaStore.ACTION_IMAGE_CAPTURE : android.content.Intent.ACTION_OPEN_DOCUMENT);

    return new Promise((resolve, reject) => {
      const onResult = (event: { requestCode: number; resultCode: number; intent: android.content.Intent }) => {
        if (event.requestCode !== this.requestCode) return;
        Application.android.off('activityResult', onResult);
        try {
          if (event.resultCode !== android.app.Activity.RESULT_OK) {
            resolve(undefined);
            return;
          }
          const uri = camera ? captureUri : event.intent?.getData();
          if (!uri) throw new PhotoSelectionError('Android n’a renvoyé aucune image.');
          resolve(this.persist(context, uri, folder));
        } catch (error) {
          reject(error);
        } finally {
          temp?.delete();
        }
      };

      try {
        if (temp) {
          captureUri = androidx.core.content.FileProvider.getUriForFile(context, context.getPackageName() + '.secondmain.photos', temp);
          intent.putExtra(android.provider.MediaStore.EXTRA_OUTPUT, captureUri);
          intent.setClipData(android.content.ClipData.newRawUri('Photo', captureUri));
          intent.addFlags(android.content.Intent.FLAG_GRANT_WRITE_URI_PERMISSION | android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION);
        } else {
          intent.setType('image/*');
          intent.addCategory(android.content.Intent.CATEGORY_OPENABLE);
        }
        Application.android.on('activityResult', onResult);
        activity.startActivityForResult(intent, this.requestCode);
      } catch (error) {
        Application.android.off('activityResult', onResult);
        temp?.delete();
        reject(new PhotoSelectionError(camera
          ? 'Impossible d’ouvrir l’appareil photo. Vous pouvez utiliser la galerie.'
          : 'Impossible d’ouvrir le sélecteur d’images Android.'));
      }
    });
  }

  private persist(context: android.content.Context, uri: android.net.Uri, directory: string) {
    const decoder = (stream: java.io.InputStream, options: android.graphics.BitmapFactory.Options) =>
      android.graphics.BitmapFactory.decodeStream(stream, null, options);
    const resolver = context.getContentResolver();
    const read = <T>(fn: (stream: java.io.InputStream) => T): T => {
      const stream = resolver.openInputStream(uri);
      if (!stream) throw new Error('Photo introuvable');
      try { return fn(stream); } finally { stream.close(); }
    };
    const options = new android.graphics.BitmapFactory.Options();
    options.inJustDecodeBounds = true;
    read(stream => decoder(stream, options));
    options.inJustDecodeBounds = false;
    options.inSampleSize = 1;
    while (Math.max(options.outWidth, options.outHeight) / options.inSampleSize > 2048) options.inSampleSize *= 2;
    const bitmap = read(stream => decoder(stream, options));
    if (!bitmap) throw new Error('Photo invalide');
    let oriented = bitmap;
    const folder = Folder.fromPath(directory);
    const file = path.join(folder.path, java.util.UUID.randomUUID().toString() + '.jpg');
    try {
      let orientation = 1;
      if (android.os.Build.VERSION.SDK_INT >= 24) {
        try {
          orientation = read(stream => new android.media.ExifInterface(stream).getAttributeInt('Orientation', 1));
        } catch {
          // Some image formats have no readable EXIF segment.
        }
      }
      const matrix = new android.graphics.Matrix();
      const angle = [0, 0, 0, 180, 180, 90, 90, 270, 270][orientation] || 0;
      matrix.setRotate(angle);
      if ([2, 4, 5, 7].includes(orientation)) matrix.postScale(-1, 1);
      if (!matrix.isIdentity()) {
        oriented = android.graphics.Bitmap.createBitmap(bitmap, 0, 0, bitmap.getWidth(), bitmap.getHeight(), matrix, true);
      }
      const output = new java.io.FileOutputStream(file);
      try {
        if (!oriented.compress(android.graphics.Bitmap.CompressFormat.JPEG, 87, output)) throw new Error('Écriture impossible');
      } finally {
        output.close();
      }
      return file;
    } catch (error) {
      new java.io.File(file).delete();
      throw error;
    } finally {
      if (oriented !== bitmap) oriented.recycle();
      bitmap.recycle();
    }
  }
}
