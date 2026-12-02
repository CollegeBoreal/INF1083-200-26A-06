import { Application, isIOS, Utils } from '@nativescript/core'
import { URL_SUPABASE } from './compte.service'

// Connexion avec LinkedIn (OpenID Connect) par Supabase Auth.
// iOS : ASWebAuthenticationSession (fenêtre de connexion système, partage les cookies de Safari).
// Android : le navigateur, puis retour par le lien sankotalent://auth (déclaré dans AndroidManifest.xml).
const N = globalThis as any
const RETOUR = 'sankotalent://auth'
let session: any = null
let fournisseur: any = null

function adresseAutorisation(): string {
  return `${URL_SUPABASE}/auth/v1/authorize?provider=linkedin_oidc&redirect_to=${encodeURIComponent(RETOUR)}`
}

export function connexionLinkedIn(): Promise<string | null> {
  return isIOS ? viaIos() : viaAndroid()
}

function viaIos(): Promise<string | null> {
  return new Promise((resolve) => {
    const Fournisseur = N.NSObject.extend(
      {
        presentationAnchorForWebAuthenticationSession() {
          const app = N.UIApplication.sharedApplication
          return app.keyWindow || app.windows.firstObject
        },
      },
      { protocols: [N.ASWebAuthenticationPresentationContextProviding] },
    )
    fournisseur = Fournisseur.new()
    session = N.ASWebAuthenticationSession.alloc().initWithURLCallbackURLSchemeCompletionHandler(
      N.NSURL.URLWithString(adresseAutorisation()),
      'sankotalent',
      (url: any, erreur: any) => {
        session = null
        fournisseur = null
        resolve(erreur || !url ? null : String(url.absoluteString))
      },
    )
    session.presentationContextProvider = fournisseur
    session.prefersEphemeralWebBrowserSession = false
    session.start()
  })
}

function viaAndroid(): Promise<string | null> {
  return new Promise((resolve) => {
    let fini = false
    const terminer = (url: string | null) => {
      if (fini) return
      fini = true
      Application.android.off(Application.android.activityNewIntentEvent as any, surIntention)
      Application.off(Application.resumeEvent, surRetour)
      resolve(url)
    }
    const surIntention = (args: any) => {
      const data = args.intent?.getData()
      const url = data ? String(data.toString()) : ''
      if (url.startsWith(RETOUR)) terminer(url)
    }
    // Retour à l'application sans passer par le lien (connexion abandonnée) : on attend un peu le lien
    const surRetour = () => setTimeout(() => terminer(null), 1500)
    Application.android.on(Application.android.activityNewIntentEvent as any, surIntention)
    setTimeout(() => Application.on(Application.resumeEvent, surRetour), 1000)
    Utils.openUrl(adresseAutorisation())
  })
}
