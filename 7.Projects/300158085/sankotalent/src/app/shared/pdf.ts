// PDF d'un document affiché (facture), sans paquet : outils PDF du téléphone.
// iOS : UIGraphicsPDFRenderer, puis la feuille de partage (« Enregistrer dans Fichiers », Mail…).
// Android : android.graphics.pdf.PdfDocument, enregistré dans Téléchargements (MediaStore, Android 10+) ;
// non vérifié sur Android (pas de SDK Android sur le Mac de développement).
import { isIOS, knownFolders, path, Utils, View } from '@nativescript/core'

declare const UIGraphicsPDFRenderer: any
declare const UIGraphicsPDFRendererFormat: any
declare const UIActivityViewController: any
declare const NSURL: any
declare const CGRectMake: any
declare const CGContextSaveGState: any
declare const CGContextRestoreGState: any
declare const CGContextTranslateCTM: any
declare const CGContextScaleCTM: any
declare const CGContextClipToRect: any

// A4 en points (1/72 de pouce), marge de 1,27 cm
export const A4 = { largeur: 595.28, hauteur: 841.89, marge: 36 }

// Échelle pour remplir la largeur utile, hauteur de vue par page, nombre de pages
export function decoupage(largeurVue: number, hauteurVue: number): { echelle: number; parPage: number; pages: number } {
  if (!(largeurVue > 0) || !(hauteurVue > 0)) return { echelle: 1, parPage: A4.hauteur - 2 * A4.marge, pages: 1 }
  const echelle = (A4.largeur - 2 * A4.marge) / largeurVue
  const parPage = (A4.hauteur - 2 * A4.marge) / echelle
  return { echelle, parPage, pages: Math.max(1, Math.ceil(hauteurVue / parPage - 1e-6)) }
}

export function nomPdf(numero: string, langue: 'fr' | 'en'): string {
  return `${langue === 'fr' ? 'Facture' : 'Invoice'}-${numero.replace(/[^\w-]+/g, '_')}.pdf`
}

// iOS : écrit le PDF dans le dossier temporaire et ouvre la feuille de partage. Android : l'enregistre
// dans Téléchargements. Renvoie le chemin (iOS) ou le nom (Android).
export function exporterPdf(vue: View, nom: string): string {
  return isIOS ? pdfIos(vue, nom) : pdfAndroid(vue, nom)
}

function pdfIos(vue: View, nom: string): string {
  const v = vue.ios
  const largeur = v.bounds.size.width
  const hauteur = v.bounds.size.height
  const d = decoupage(largeur, hauteur)
  const chemin = path.join(knownFolders.temp().path, nom)
  const rendu = UIGraphicsPDFRenderer.alloc().initWithBoundsFormat(CGRectMake(0, 0, A4.largeur, A4.hauteur), UIGraphicsPDFRendererFormat.defaultFormat())
  const ok = rendu.writePDFToURLWithActionsError(NSURL.fileURLWithPath(chemin), (ctx: any) => {
    for (let i = 0; i < d.pages; i++) {
      ctx.beginPage()
      const c = ctx.CGContext
      CGContextSaveGState(c)
      CGContextTranslateCTM(c, A4.marge, A4.marge)
      CGContextScaleCTM(c, d.echelle, d.echelle)
      CGContextTranslateCTM(c, 0, -i * d.parPage)
      CGContextClipToRect(c, CGRectMake(0, i * d.parPage, largeur, d.parPage))
      v.layer.renderInContext(c)
      CGContextRestoreGState(c)
    }
  })
  if (ok === false) throw new Error('pdf')
  const vc = UIActivityViewController.alloc().initWithActivityItemsApplicationActivities([NSURL.fileURLWithPath(chemin)], null)
  let haut = Utils.ios.getRootViewController()
  while (haut?.presentedViewController) haut = haut.presentedViewController
  if (vc.popoverPresentationController) vc.popoverPresentationController.sourceView = haut.view
  haut.presentViewControllerAnimatedCompletion(vc, true, null)
  return chemin
}

function pdfAndroid(vue: View, nom: string): string {
  const a = (globalThis as any).android
  if (a.os.Build.VERSION.SDK_INT < 29) throw new Error('android-ancien')
  const v = vue.android
  const d = decoupage(v.getWidth(), v.getHeight())
  const doc = new a.graphics.pdf.PdfDocument()
  const l = Math.round(A4.largeur)
  const h = Math.round(A4.hauteur)
  for (let i = 0; i < d.pages; i++) {
    const page = doc.startPage(new a.graphics.pdf.PdfDocument.PageInfo.Builder(l, h, i + 1).create())
    const c = page.getCanvas()
    c.translate(A4.marge, A4.marge)
    c.scale(d.echelle, d.echelle)
    c.translate(0, -i * d.parPage)
    c.clipRect(0, i * d.parPage, v.getWidth(), (i + 1) * d.parPage)
    v.draw(c)
    doc.finishPage(page)
  }
  const valeurs = new a.content.ContentValues()
  const MS = a.provider.MediaStore
  valeurs.put(MS.MediaColumns.DISPLAY_NAME, nom)
  valeurs.put(MS.MediaColumns.MIME_TYPE, 'application/pdf')
  valeurs.put(MS.MediaColumns.RELATIVE_PATH, 'Download/')
  const resolveur = Utils.android.getApplicationContext().getContentResolver()
  const uri = resolveur.insert(MS.Downloads.EXTERNAL_CONTENT_URI, valeurs)
  const sortie = resolveur.openOutputStream(uri)
  try {
    doc.writeTo(sortie)
  } finally {
    sortie.close()
    doc.close()
  }
  return nom
}
