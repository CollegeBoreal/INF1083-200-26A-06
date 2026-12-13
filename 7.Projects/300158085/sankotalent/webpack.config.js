const webpack = require("@nativescript/webpack");

module.exports = (env) => {
	webpack.init(env);

	// Learn how to customize:
	// https://docs.nativescript.org/webpack

	const config = webpack.resolveConfig();
	const key = (process.env.SANKOTALENT_PUBLIC_KEY || "").trim();
	// Serveur visé : la production par défaut, ou un projet de test (SANKOTALENT_URL=https://<ref>.supabase.co)
	// Avec une clé, l'adresse doit être donnée explicitement : une clé du projet de test compilée sans adresse
	// partait sur la production (401 « Invalid API key »). Voir docs/REPRISE_EXAMEN.md du site.
	if (key && !(process.env.SANKOTALENT_URL || "").trim()) {
		throw new Error("SANKOTALENT_URL est obligatoire quand SANKOTALENT_PUBLIC_KEY est fournie (ex. https://<identifiant>.supabase.co).");
	}
	const url = (process.env.SANKOTALENT_URL || "https://muzhtbiimtklfcjpcyqv.supabase.co").trim().replace(/\/+$/, "");
	const ref = (url.match(/^https:\/\/([a-z0-9]{20})\.supabase\.co$/) || [])[1];
	if (!ref) {
		throw new Error("SANKOTALENT_URL doit avoir la forme https://<identifiant de 20 caractères>.supabase.co");
	}
	if (ref !== "muzhtbiimtklfcjpcyqv") {
		console.warn(`\n⚠️  Application compilée pour le projet ${ref} (PAS la production).\n`);
	}
	if (!key) {
		console.warn("\n⚠️  SANKOTALENT_PUBLIC_KEY est vide : l'application est compilée SANS serveur (comptes, examens en ligne et paiements indisponibles).\n");
	}
	if (key && !isPublicKey(key, ref)) {
		throw new Error("SANKOTALENT_PUBLIC_KEY doit être une clé publique publishable ou anon de SankoTalent.");
	}
	config.plugins.push({
		apply(compiler) {
			new compiler.webpack.DefinePlugin({
				SANKOTALENT_CLE_PUBLIQUE: JSON.stringify(key),
				SANKOTALENT_URL_SERVEUR: JSON.stringify(url),
			}).apply(compiler);
		},
	});
	return config;
};

function isPublicKey(key, ref) {
	if (/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) return true;
	try {
		const claims = JSON.parse(Buffer.from(key.split(".")[1], "base64url").toString("utf8"));
		return claims.role === "anon" && claims.ref === ref;
	} catch {
		return false;
	}
}
