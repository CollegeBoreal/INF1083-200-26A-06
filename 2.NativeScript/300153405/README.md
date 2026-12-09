# TP NativeScript — 300153405

## Objectif

Ce laboratoire a pour objectif de préparer un environnement de développement NativeScript sous Windows, de créer une première application NativeScript avec Angular et de l'exécuter sur un téléphone Android réel.

Le projet NativeScript se trouve dans :

```text
2.NativeScript/300153405/B300153405/
```

Les captures utilisées pour documenter le travail sont placées dans :

```text
2.NativeScript/300153405/images/
```

---

## 1. Installation de Node.js et npm

Node.js LTS a été installé avec Chocolatey :

```powershell
choco install nodejs-lts -y
```

Vérification :

```powershell
node --version
npm --version
```

---

## 2. Installation de NativeScript

Installation de la CLI NativeScript :

```powershell
npm install -g nativescript
```

Vérification :

```powershell
ns --version
```

La version utilisée pendant le laboratoire est NativeScript 9.1.1.

---

## 3. Configuration de PowerShell

PowerShell bloquait l'exécution des scripts `npm.ps1` et `ns.ps1`.

Pour autoriser leur exécution pour la session courante :

```powershell
Set-ExecutionPolicy Bypass -Scope Process -Force
```

---

## 4. Installation et configuration de Java

Le JDK Temurin 21 a été installé avec Chocolatey :

```powershell
choco install -y temurin21
```

Vérification :

```powershell
java --version
javac --version
```

Résultat obtenu :

```text
openjdk 21.0.9
javac 21.0.9
```

Le chemin du JDK a ensuite été configuré dans `JAVA_HOME`.

![Java JDK 21](images/01_java_jdk.png)

---

## 5. Installation et configuration du SDK Android

Android Studio a été installé avec le type d'installation **Standard**.

Dans le SDK Manager, les composants nécessaires ont été installés, notamment :

- Android SDK Build-Tools
- Android SDK Platform-Tools
- Android SDK Command-line Tools
- Android Emulator

Les Build-Tools 36.0.0 et 37.0.0 sont installés.

![Android SDK Build-Tools](images/02_android_sdk_build_tools.png)

Le SDK Android est situé dans :

```text
C:\Users\PC\AppData\Local\Android\Sdk
```

La variable `ANDROID_HOME` a été configurée pour pointer vers ce dossier.

---

## 6. Vérification de l'environnement NativeScript

La commande suivante a été utilisée :

```powershell
ns doctor android
```

Le diagnostic indique :

```text
No issues were detected.
```

NativeScript confirme notamment que :

- `ANDROID_HOME` est correctement configuré ;
- ADB est correctement installé ;
- le SDK Android est installé ;
- un SDK Android compatible est disponible ;
- `javac` est correctement configuré ;
- le JDK est correctement configuré.

![Diagnostic NativeScript](images/03_ns_doctor_ok.png)

---

## 7. Connexion d'un téléphone Android réel

Le mode développeur et le débogage USB ont été activés sur le téléphone.

La commande suivante permet de vérifier la connexion :

```powershell
adb devices
```

Le téléphone est détecté avec l'état `device`.

![Téléphone détecté par ADB](images/04_adb_telephone.png)

---

## 8. Création du projet NativeScript

Le projet a été créé avec :

```powershell
ns create B300153405
```

Les choix effectués sont :

```text
Style : Angular
Template : Hello World
```

![Création Angular Hello World](images/05_creation_angular_hello_world.png)

Le projet est ensuite accessible dans :

```text
2.NativeScript/300153405/B300153405/
```

---

## 9. Exécution de l'application Android

Depuis le dossier du projet :

```powershell
ns run android
```

NativeScript a compilé le projet, généré l'APK, installé l'application sur le téléphone et lancé l'application.

La console confirme notamment :

```text
Project successfully built.
Successfully installed on device.
Successfully synced application.
Angular is running in development mode.
```

![Build Android réussi](images/06_build_android_reussi.png)

---

## 10. Résultat sur le téléphone

L'application NativeScript fonctionne correctement sur le téléphone Android réel.

Elle affiche la liste **Computer Scientists**, avec notamment :

- Alan Turing
- Grace Hopper
- Donald Knuth
- Ada Lovelace
- John von Neumann
- Tim Berners-Lee
- Edsger Dijkstra
- Linus Torvalds
- Dennis Ritchie
- Bjarne Stroustrup
- Steve Wozniak
- John Backus
- Niklaus Wirth

![Application NativeScript sur Android](images/07_application_android.jpeg)

---

## Conclusion

Le laboratoire est terminé avec succès. L'environnement NativeScript sous Windows est fonctionnel et l'application Angular a été compilée, installée et exécutée sur un téléphone Android réel.
