import { Application, File, knownFolders, path } from '@nativescript/core';
import { newId } from './api';

const pickRequest = 4713;
const activity = () => Application.android.foregroundActivity || Application.android.startActivity;

export function pickVideo(limit: number, draft: boolean): Promise<string | null> {
  const host = activity();
  const intent = new android.content.Intent(android.content.Intent.ACTION_OPEN_DOCUMENT);
  intent.addCategory(android.content.Intent.CATEGORY_OPENABLE);
  intent.setType('video/mp4');
  intent.putExtra(android.content.Intent.EXTRA_LOCAL_ONLY, true);
  return new Promise((resolve, reject) => {
    const result = (event) => {
      if (event.requestCode !== pickRequest) return;
      Application.android.off(Application.android.activityResultEvent, result);
      if (event.resultCode !== android.app.Activity.RESULT_OK) {
        resolve(null);
        return;
      }
      const folder = draft ? knownFolders.documents() : knownFolders.temp();
      const file = path.join(folder.getFolder('videos-annonces').path, newId() + '.mp4');
      try {
        const uri = event.intent?.getData();
        if (!uri) throw new Error('Fichier introuvable.');
        const input = host.getContentResolver().openInputStream(uri);
        if (!input) throw new Error('Impossible de lire la vidéo.');
        try {
          const output = new java.io.FileOutputStream(file);
          try {
            const buffer = Array.create('byte', 65536);
            let total = 0;
            let count: number;
            while ((count = input.read(buffer)) !== -1) {
              total += count;
              if (total > limit) throw new Error('La vidéo dépasse la limite autorisée.');
              output.write(buffer, 0, count);
            }
            if (!total) throw new Error('Le fichier est vide.');
          } finally {
            output.close();
          }
        } finally {
          input.close();
        }
        resolve(file);
      } catch (e) {
        if (File.exists(file)) new java.io.File(file).delete();
        reject(e);
      }
    };
    Application.android.on(Application.android.activityResultEvent, result);
    try {
      host.startActivityForResult(intent, pickRequest);
    } catch (e) {
      Application.android.off(Application.android.activityResultEvent, result);
      reject(e);
    }
  });
}

export function playVideo(source: string) {
  const host = activity();
  const dialog = new android.app.Dialog(host);
  const frame = new android.widget.FrameLayout(host);
  frame.setBackgroundColor(android.graphics.Color.BLACK);
  const player = new android.widget.VideoView(host);
  frame.addView(player, new android.widget.FrameLayout.LayoutParams(-1, -2, android.view.Gravity.CENTER));
  const controls = new android.widget.MediaController(host);
  player.setMediaController(controls);
  dialog.setContentView(frame);
  dialog.setOnDismissListener(new android.content.DialogInterface.OnDismissListener({
    onDismiss: () => { controls.hide(); player.stopPlayback(); },
  }));
  dialog.show();
  dialog.getWindow().setLayout(-1, -1);
  player.setVideoURI(source.startsWith('/') ? android.net.Uri.fromFile(new java.io.File(source)) : android.net.Uri.parse(source));
  player.start();
}
