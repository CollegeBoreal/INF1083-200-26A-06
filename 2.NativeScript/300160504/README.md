# 300160504 – NativeScript : Répertoire des pilotes F1

## 📱 Description du projet

Dans ce travail du cours INF1083, j'ai créé une application mobile avec **NativeScript** et **TypeScript**. Le projet porte le nom de mon identifiant étudiant : **`B300160504`**.

L'application s'appelle **« Répertoire des pilotes F1 »**. Au lieu de la liste d'origine du modèle, elle affiche **ma propre liste** de 8 pilotes de Formule 1 avec leur écurie, dans un `ListView`. Elle a été testée sur l'émulateur Android `emulator-5554`.

| Élément | Valeur |
|---|---|
| Nom du projet | `B300160504` |
| Identifiant de l'application | `org.nativescript.B300160504` |
| Plateforme testée | Android (émulateur `emulator-5554`) |
| Fichiers modifiés | `app/main-view-model.ts`, `app/main-page.xml` |

---

## 1. Création du projet

J'ai créé le projet avec mon identifiant, puis je suis entré dans son dossier :

```bash
ns create B300160504
cd B300160504
```

La structure du projet contient le dossier `app/`, avec trois fichiers principaux :

- `main-page.xml` : l'interface (ce qu'on voit à l'écran) ;
- `main-page.ts` : le code qui relie la page à ses données ;
- `main-view-model.ts` : le modèle qui contient les données.

---

## 2. Création de la liste des pilotes (modèle)

Dans `app/main-view-model.ts`, j'ai remplacé le contenu du modèle `HelloWorldModel` par un tableau `drivers`. Chaque pilote a un **nom** (`name`) et une **écurie** (`team`).

```typescript
import { Observable } from '@nativescript/core';

export class HelloWorldModel extends Observable {
    public drivers = [
        { name: "Max Verstappen",  team: "Red Bull Racing" },
        { name: "Lando Norris",    team: "McLaren" },
        { name: "Charles Leclerc", team: "Ferrari" },
        { name: "Lewis Hamilton",  team: "Ferrari" },
        { name: "George Russell",  team: "Mercedes" },
        { name: "Oscar Piastri",   team: "McLaren" },
        { name: "Fernando Alonso", team: "Aston Martin" },
        { name: "Pierre Gasly",    team: "Alpine" }
    ];
}
```

![Modèle - début de la liste](images/01-modele-liste.png)

![Modèle - fin de la liste](images/02-modele-liste-fin.png)

---

## 3. Liaison entre la page et le modèle

Dans `app/main-page.ts`, la fonction `navigatingTo` crée un objet `HelloWorldModel` et le donne comme `bindingContext` à la page. C'est grâce à ça que la page peut utiliser la liste `drivers`.

```typescript
import { EventData, Page } from '@nativescript/core'
import { HelloWorldModel } from './main-view-model'

export function navigatingTo(args: EventData) {
  const page = <Page>args.object
  page.bindingContext = new HelloWorldModel()
}
```

![main-page.ts](images/03-main-page-ts.png)

---

## 4. Premier essai de l'interface : la liste reste vide

Dans ma première version de `main-page.xml`, j'ai utilisé des noms en français : `pilotes`, `nom` et `description`.

![main-page.xml - première version](images/04-xml-erreur.png)

La compilation a réussi (`webpack compiled successfully`, `No typescript errors found`) et l'application a été envoyée sur l'émulateur :

```bash
ns run android
```

![Première compilation](images/05-compilation-1.png)

**Problème :** l'application affichait seulement le titre, **sans aucun pilote**.

![Liste vide sur l'émulateur](images/06-liste-vide.png)

**Cause :** les noms utilisés dans le XML ne correspondaient pas à ceux du modèle. La page cherchait `pilotes`, `nom` et `description`, mais le modèle contient `drivers`, `name` et `team`. Le *data binding* ne trouvait donc aucune donnée.

---

## 5. Correction de l'interface

J'ai corrigé `main-page.xml` pour utiliser les mêmes noms que dans le modèle :

- `items="{{ drivers }}"` pour la liste ;
- `{{ name }}` pour le nom du pilote ;
- `{{ team }}` pour l'écurie.

```xml
<Page xmlns="http://schemas.nativescript.org/tns.xsd">

    <ActionBar title="B300160504" />

    <StackLayout>

        <Label text="Répertoire des pilotes F1"
               class="h1 text-center" textWrap="true" />

        <ListView items="{{ drivers }}">
            <ListView.itemTemplate>
                <StackLayout class="p-10">
                    <Label text="{{ name }}" class="h2"   textWrap="true" />
                    <Label text="{{ team }}" class="body" textWrap="true" />
                </StackLayout>
            </ListView.itemTemplate>
        </ListView>

    </StackLayout>

</Page>
```

![main-page.xml corrigé](images/07-xml-corrige.png)

---

## 6. Compilation et installation sur l'émulateur

J'ai relancé `ns run android`. Le projet a été compilé (`Project successfully built`), puis l'APK a été installé et l'application synchronisée sur `emulator-5554`, avec le rechargement à chaud (**HMR**) activé.

![Compilation et installation](images/08-compilation-2.png)

---

## 7. Résultat : l'application fonctionne ✅

L'application affiche maintenant le titre **« Répertoire des pilotes F1 »** et la liste des 8 pilotes, chacun avec son écurie.

![Application sur l'émulateur Android](images/09-app-pilotes.png)

---

## 8. Amélioration : hauteur du ListView

Pendant l'exécution, NativeScript affichait cet avertissement :

```text
Avoid using ListView or ScrollView with no explicit height set inside StackLayout.
```

Un `ListView` placé dans un `StackLayout` sans hauteur peut nuire aux performances. Pour régler ça, j'ai ajouté une hauteur au `ListView` :

```xml
<ListView items="{{ drivers }}" height="100%">
```

![ListView avec height="100%"](images/10-xml-height.png)

---

## ✅ Conclusion

- J'ai créé le projet NativeScript `B300160504` et je l'ai exécuté sur un émulateur Android.
- J'ai remplacé la liste d'origine par **ma propre liste** de pilotes de F1.
- J'ai trouvé et corrigé un problème de *data binding* : les noms dans le XML doivent être identiques à ceux du modèle.
- J'ai corrigé l'avertissement de performance du `ListView` en lui donnant une hauteur.
