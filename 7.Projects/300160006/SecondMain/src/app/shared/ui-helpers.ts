import { Application, Dialogs } from '@nativescript/core';

export function icon(name: string) { return '~/assets/icons/' + name + '.png'; }

export const normalize = (value: string) => value.trim().toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export function share(text: string) {
    const activity = Application.android?.foregroundActivity;
    if (!activity) return;
    const intent = new android.content.Intent(android.content.Intent.ACTION_SEND);
    intent.setType('text/plain');
    intent.putExtra(android.content.Intent.EXTRA_TEXT, text);
    activity.startActivity(android.content.Intent.createChooser(intent, 'Partager'));
  }

export async function choose(title: string, options: string[]) {
    const value = await Dialogs.action(title, 'Annuler', options);
    return options.includes(value) ? value : undefined;
  }

export async function prompt(title: string, defaultText = '') {
    const result = await Dialogs.prompt({ title, defaultText, okButtonText: 'Enregistrer', cancelButtonText: 'Annuler' });
    return result.result ? result.text.trim() : '';
  }

export function info(title: string, message: string) { void Dialogs.alert({ title, message, okButtonText: 'Fermer' }); }
