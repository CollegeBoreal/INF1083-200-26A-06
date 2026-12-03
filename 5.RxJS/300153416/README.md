# TP RxJS - INF1083
 Étudiant : Khalil Rouabah
Résumé détaillé du travail :

Préparation de l'espace de travail dans le dépôt INF1083-200-26A-06 sur la branche main avec la structure 5.RxJS/300153416, incluant le fichier README.md (Étudiant : Khalil Rouabah), le dossier images et le dossier projet b300153416

Création du modèle de données Country (src/app/shared/country.ts) avec les propriétés id, name et capital

Création et configuration du service ApicallService (src/app/shared/apicall.service.ts) utilisant HttpClient et les opérateurs RxJS (map, catchError) pour rechercher un pays par capitale et retourner un Observable<Country[]>

Activation de NativeScriptHttpClientModule dans src/app/app.module.ts et de NativeScriptFormsModule dans src/app/search/search.module.ts afin de supporter les requêtes HTTP et les formulaires basés sur ngModel

Mise à jour du composant SearchComponent (src/app/search/search.component.ts et src/app/search/search.component.html) avec la liaison [(ngModel)]="name", l'événement (tap)="searchCapital()" et l'affichage des résultats dans un ListView

Validation des fichiers dans PowerShell, création du commit et envoi des changements vers le dépôt distant origin main sur GitHub   
dae9856b-fd3c-4726-b15a-f94306c90ba8
+ 3

Commandes Git en français :

PowerShell
git status
git add .
git commit -m "Ajout TP RxJS 300153416"
git pull origin main --rebase
git push origin main
<img width="2040" height="1536" alt="tp5" src="https://github.com/user-attachments/assets/bb41c244-eb9a-47aa-9449-9b3981f0d96d" />
<img width="2040" height="1536" alt="tp5" src="https://github.com/user-attachments/assets/eb6fe4d7-9336-45a9-9254-85cabb6a7bf9" />
<img width="2040" height="1536" alt="tp5" src="https://github.com/user-attachments/assets/1bb50676-99d5-49c6-aeb9-064ab26b3ebf" />
<img width="2040" height="1536" alt="tp5" src="https://github.com/user-attachments/assets/73bf9ab4-adcf-463b-ad5a-58a1c85e40e1" />



