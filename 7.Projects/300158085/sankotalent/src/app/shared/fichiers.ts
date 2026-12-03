import { Application, File, Folder, isIOS, knownFolders, path, Utils } from '@nativescript/core'

// Outils natifs pour les documents : choisir un PDF, lire un fichier en octets, compresser une vidéo.
// Les classes iOS et Android sont lues sur globalThis (le projet ne charge pas leurs déclarations TypeScript).
const N = globalThis as any

export interface FichierChoisi {
  chemin: string
  nom: string
  taille: number
  mime: string
}

export function dossierTemporaire(): Folder {
  return knownFolders.temp().getFolder('documents')
}

// ---------------------------------------------------------------------------
// Lecture d'un fichier local en ArrayBuffer (pour l'envoi vers Supabase Storage)
// ---------------------------------------------------------------------------
export function lireOctets(chemin: string): ArrayBuffer {
  if (isIOS) {
    const donnees = N.NSData.dataWithContentsOfFile(chemin)
    if (!donnees) throw new Error('Fichier illisible')
    return N.interop.bufferFromData(donnees)
  }
  const octets = File.fromPath(chemin).readSync()
  const tampon = N.java.nio.ByteBuffer.allocateDirect(octets.length)
  tampon.put(octets)
  tampon.rewind()
  return (ArrayBuffer as any).from(tampon)
}

// ---------------------------------------------------------------------------
// Choisir un PDF (CV, diplôme) dans Fichiers (iOS) ou le gestionnaire de documents (Android)
// ---------------------------------------------------------------------------
let delegueIos: any = null // gardé en mémoire tant que le sélecteur est ouvert

export function choisirPdf(): Promise<FichierChoisi | null> {
  return isIOS ? choisirPdfIos() : choisirPdfAndroid()
}

function copierVersTemp(source: string, nom: string): string {
  const dest = path.join(dossierTemporaire().path, `${Date.now()}-${nom.replace(/[^\w.-]+/g, '_')}`)
  if (isIOS) {
    const fm = N.NSFileManager.defaultManager
    if (fm.fileExistsAtPath(dest)) fm.removeItemAtPathError(dest)
    fm.copyItemAtPathToPathError(source, dest)
  }
  return dest
}

function choisirPdfIos(): Promise<FichierChoisi | null> {
  return new Promise((resolve) => {
    const Delegue = N.NSObject.extend(
      {
        documentPickerDidPickDocumentsAtURLs(_c: any, urls: any) {
          delegueIos = null
          try {
            const url = urls.objectAtIndex(0)
            const acces = url.startAccessingSecurityScopedResource()
            const nom = url.lastPathComponent
            const dest = copierVersTemp(url.path, nom)
            if (acces) url.stopAccessingSecurityScopedResource()
            const taille = Number(N.NSFileManager.defaultManager.attributesOfItemAtPathError(dest).fileSize())
            resolve({ chemin: dest, nom, taille, mime: 'application/pdf' })
          } catch {
            resolve(null)
          }
        },
        documentPickerWasCancelled() {
          delegueIos = null
          resolve(null)
        },
      },
      { protocols: [N.UIDocumentPickerDelegate] },
    )
    delegueIos = Delegue.new()
    const types = N.NSArray.arrayWithObject(N.UTTypePDF)
    const selecteur = N.UIDocumentPickerViewController.alloc().initForOpeningContentTypesAsCopy(types, true)
    selecteur.delegate = delegueIos
    selecteur.allowsMultipleSelection = false
    let haut = Utils.ios.getRootViewController()
    while (haut?.presentedViewController) haut = haut.presentedViewController
    haut.presentViewControllerAnimatedCompletion(selecteur, true, null)
  })
}

const CODE_PDF = 4211

function choisirPdfAndroid(): Promise<FichierChoisi | null> {
  return new Promise((resolve) => {
    const Intent = N.android.content.Intent
    const intention = new Intent(Intent.ACTION_OPEN_DOCUMENT)
    intention.addCategory(Intent.CATEGORY_OPENABLE)
    intention.setType('application/pdf')
    const activite = Application.android.foregroundActivity || Application.android.startActivity
    const surResultat = (args: any) => {
      if (args.requestCode !== CODE_PDF) return
      Application.android.off(Application.android.activityResultEvent as any, surResultat)
      if (args.resultCode !== N.android.app.Activity.RESULT_OK || !args.intent?.getData()) return resolve(null)
      try {
        const uri = args.intent.getData()
        const resolveur = activite.getContentResolver()
        let nom = 'document.pdf'
        let taille = 0
        const curseur = resolveur.query(uri, null, null, null, null)
        if (curseur && curseur.moveToFirst()) {
          const iNom = curseur.getColumnIndex(N.android.provider.OpenableColumns.DISPLAY_NAME)
          const iTaille = curseur.getColumnIndex(N.android.provider.OpenableColumns.SIZE)
          if (iNom >= 0) nom = curseur.getString(iNom)
          if (iTaille >= 0) taille = curseur.getLong(iTaille)
          curseur.close()
        }
        const dest = path.join(dossierTemporaire().path, `${Date.now()}-${nom.replace(/[^\w.-]+/g, '_')}`)
        const entree = resolveur.openInputStream(uri)
        const sortie = new N.java.io.FileOutputStream(dest)
        const tampon = N.Array.create('byte', 65536)
        let n = 0
        while ((n = entree.read(tampon)) > 0) sortie.write(tampon, 0, n)
        sortie.close()
        entree.close()
        resolve({ chemin: dest, nom, taille: taille || File.fromPath(dest).size, mime: 'application/pdf' })
      } catch {
        resolve(null)
      }
    }
    Application.android.on(Application.android.activityResultEvent as any, surResultat)
    activite.startActivityForResult(intention, CODE_PDF)
  })
}

// ---------------------------------------------------------------------------
// Compression d'une vidéo en MP4 720p sur iOS (la vidéo du téléphone est souvent trop lourde).
// Sur Android, la vidéo est envoyée telle quelle si elle respecte la limite de 50 Mo.
// ---------------------------------------------------------------------------
export function compresserVideo(source: string): Promise<string> {
  if (!isIOS) return Promise.resolve(source)
  return new Promise((resolve) => {
    try {
      const actif = N.AVURLAsset.URLAssetWithURLOptions(N.NSURL.fileURLWithPath(source), null)
      const export_ = N.AVAssetExportSession.alloc().initWithAssetPresetName(actif, N.AVAssetExportPreset1280x720)
      const dest = path.join(dossierTemporaire().path, `${Date.now()}-video.mp4`)
      export_.outputURL = N.NSURL.fileURLWithPath(dest)
      export_.outputFileType = N.AVFileTypeMPEG4
      export_.shouldOptimizeForNetworkUse = true
      export_.exportAsynchronouslyWithCompletionHandler(() => {
        // 3 = AVAssetExportSessionStatusCompleted ; sinon on garde l'original
        resolve(export_.status === 3 ? dest : source)
      })
    } catch {
      resolve(source)
    }
  })
}

export function taille(chemin: string): number {
  try {
    return File.fromPath(chemin).size
  } catch {
    return 0
  }
}

// Ouvre un fichier local avec l'application du téléphone (Aperçu, lecteur vidéo…)
export function ouvrirFichier(chemin: string): boolean {
  return Utils.openFile(chemin)
}
