import { Injectable } from '@angular/core';

import { firebase } from '@nativescript/firebase-core';
import { FieldValue } from '@nativescript/firebase-firestore';

import { AuthService } from './auth.service';
import { ChurchFirestoreService } from './church-firestore.service';

export interface FirestoreEvent {
  id: string;
  churchId: string;
  authorUid: string;

  title: string;
  date: string;
  time: string;
  location: string;
  description: string;

  createdAt: any;
  updatedAt: any;
}

export interface EventInput {
  title: string;
  date: string;
  time: string;
  location: string;
  description: string;
}

@Injectable({
  providedIn: 'root'
})
export class EventFirestoreService {

  constructor(
    private authService: AuthService,
    private churchService: ChurchFirestoreService
  ) {}

  // ==========================================
  // COLLECTION DES EVENEMENTS
  // ==========================================

  private collection(churchId: string) {

    return firebase()
      .firestore()
      .collection('churches')
      .doc(churchId)
      .collection('events');

  }

  // ==========================================
  // COLLECTION DES PARTICIPANTS
  // ==========================================

  private participants(
    churchId: string,
    eventId: string
  ) {

    return this.collection(churchId)
      .doc(eventId)
      .collection('participants');

  }

  // ==========================================
  // VERIFIER LA CONNEXION
  // ==========================================

  private requireUser() {

    const user = this.authService.getCurrentUser();

    if (!user || !this.authService.isLoggedIn()) {

      throw new Error(
        'Vous devez vous connecter.'
      );

    }

    return user;

  }

  // ==========================================
  // VERIFIER LA SESSION
  // ==========================================

  private checkSession(uid: string): void {

    const user = this.requireUser();

    if (user.uid !== uid) {

      throw new Error(
        'La session a changé.'
      );

    }

  }

  // ==========================================
  // VERIFIER LE PASTEUR PROPRIETAIRE
  // ==========================================

  private async requireOwner(churchId: string) {

    const user = this.requireUser();

    if (!this.authService.isAdmin()) {

      throw new Error(
        'Action réservée aux pasteurs.'
      );

    }

    const church =
      await this.churchService.getChurchById(churchId);

    this.checkSession(user.uid);

    if (!church || church.ownerUid !== user.uid) {

      throw new Error(
        'Vous ne gérez pas cette église.'
      );

    }

    return user;

  }

  // ==========================================
  // VERIFIER LES INFORMATIONS
  // ==========================================

  private normalize(input: EventInput): EventInput {

    const data = {
      title: input.title.trim(),
      date: input.date.trim(),
      time: input.time.trim(),
      location: input.location.trim(),
      description: input.description.trim()
    };

    if (
      !data.title ||
      !data.date ||
      !data.time ||
      !data.location ||
      !data.description
    ) {

      throw new Error(
        'Veuillez remplir tous les champs.'
      );

    }

    if (data.title.length > 200) {
      throw new Error('Titre trop long.');
    }

    if (data.date.length > 50) {
      throw new Error('Date trop longue.');
    }

    if (data.time.length > 30) {
      throw new Error('Heure trop longue.');
    }

    if (data.location.length > 300) {
      throw new Error('Lieu trop long.');
    }

    if (data.description.length > 10000) {
      throw new Error('Description trop longue.');
    }

    return data;

  }

  // ==========================================
  // CREER UN EVENEMENT
  // ==========================================

  async createEvent(
    churchId: string,
    input: EventInput
  ): Promise<string> {

    const data = this.normalize(input);

    const user = await this.requireOwner(churchId);

    this.checkSession(user.uid);

    const reference = await this.collection(churchId)
      .add({

        ...data,

        authorUid: user.uid,

        createdAt: FieldValue.serverTimestamp(),

        updatedAt: FieldValue.serverTimestamp()

      });

    console.log(
      'DAILY FAITH : Événement Firebase créé.',
      reference.id
    );

    return reference.id;

  }

  // ==========================================
  // RECUPERER LES EVENEMENTS D'UNE EGLISE
  // ==========================================

  async getChurchEvents(
    churchId: string
  ): Promise<FirestoreEvent[]> {

    const user = this.requireUser();

    const snapshot = await this.collection(churchId)
      .orderBy('createdAt', 'desc')
      .get();

    this.checkSession(user.uid);

    const events = snapshot.docs.map(doc => {

      const data = doc.data();

      return {

        ...data,

        id: doc.id,

        churchId

      } as FirestoreEvent;

    });

    console.log(
      'DAILY FAITH : Événements Firebase chargés =',
      events.length
    );

    return events;

  }

  // ==========================================
  // RECUPERER UN EVENEMENT
  // ==========================================

  async getEventById(
    churchId: string,
    eventId: string
  ): Promise<FirestoreEvent | null> {

    const user = this.requireUser();

    const snapshot = await this.collection(churchId)
      .doc(eventId)
      .get();

    this.checkSession(user.uid);

    if (!snapshot.exists) {
      return null;
    }

    return {

      ...snapshot.data(),

      id: snapshot.id,

      churchId

    } as FirestoreEvent;

  }

  // ==========================================
  // MODIFIER UN EVENEMENT
  // ==========================================

  async updateEvent(
    churchId: string,
    eventId: string,
    input: EventInput
  ): Promise<void> {

    const data = this.normalize(input);

    const user = await this.requireOwner(churchId);

    this.checkSession(user.uid);

    await this.collection(churchId)
      .doc(eventId)
      .update({

        ...data,

        updatedAt: FieldValue.serverTimestamp()

      });

    console.log(
      'DAILY FAITH : Événement Firebase modifié.',
      eventId
    );

  }

  // ==========================================
  // SUPPRIMER UN EVENEMENT
  // ==========================================

  async deleteEvent(
    churchId: string,
    eventId: string
  ): Promise<void> {

    const user = await this.requireOwner(churchId);

    this.checkSession(user.uid);

    await this.collection(churchId)
      .doc(eventId)
      .delete();

    console.log(
      'DAILY FAITH : Événement Firebase supprimé.',
      eventId
    );

  }

  // ==========================================
  // VERIFIER UNE PARTICIPATION
  // ==========================================

  async isRegistered(
    churchId: string,
    eventId: string
  ): Promise<boolean> {

    const user = this.requireUser();

    const snapshot = await this.participants(
      churchId,
      eventId
    )
      .doc(user.uid)
      .get();

    this.checkSession(user.uid);

    return snapshot.exists;

  }

  // ==========================================
  // NOMBRE DE PARTICIPANTS
  // ==========================================

  async getParticipantsCount(
    churchId: string,
    eventId: string
  ): Promise<number> {

    const user = this.requireUser();

    const snapshot = await this.participants(
      churchId,
      eventId
    ).get();

    this.checkSession(user.uid);

    return snapshot.docs.length;

  }

  // ==========================================
  // CONFIRMER OU ANNULER UNE PARTICIPATION
  // ==========================================

  async toggleParticipation(
    churchId: string,
    eventId: string
  ): Promise<boolean> {

    const user = this.requireUser();

    if (user.role !== 'member') {

      throw new Error(
        'Action réservée aux membres.'
      );

    }

    const reference = this.participants(
      churchId,
      eventId
    ).doc(user.uid);

    const snapshot = await reference.get();

    this.checkSession(user.uid);

    if (snapshot.exists) {

      await reference.delete();

      console.log(
        'DAILY FAITH : Participation Firebase annulée.',
        eventId
      );

      return false;

    }

    await reference.set({

      registeredAt: FieldValue.serverTimestamp()

    });

    console.log(
      'DAILY FAITH : Participation Firebase enregistrée.',
      eventId
    );

    return true;

  }

}