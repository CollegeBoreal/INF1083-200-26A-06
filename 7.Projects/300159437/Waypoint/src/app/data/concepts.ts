import { Concept } from '../models/lesson.model';

/**
 * Content library used by the generator.
 * Each concept exists in every language, so any language pair works
 * (French -> English, English -> Spanish, Spanish -> French, ...).
 * To add content, add a new object to this list.
 */
export const CONCEPTS: Concept[] = [
  // Greetings & politeness
  {
    id: 'hello', emoji: '👋', category: 'Greetings',
    word: { en: 'Hello', fr: 'Bonjour', es: 'Hola' },
    example: { en: 'Hello, how are you?', fr: 'Bonjour, comment ça va ?', es: 'Hola, ¿cómo estás?' },
  },
  {
    id: 'thanks', emoji: '🙏', category: 'Greetings',
    word: { en: 'Thank you', fr: 'Merci', es: 'Gracias' },
    example: { en: 'Thank you for your help.', fr: 'Merci pour ton aide.', es: 'Gracias por tu ayuda.' },
  },
  {
    id: 'please', emoji: '🥺', category: 'Greetings',
    word: { en: 'Please', fr: "S'il vous plaît", es: 'Por favor' },
    example: { en: 'Can I have some water, please?', fr: "Je peux avoir de l'eau, s'il vous plaît ?", es: '¿Me da agua, por favor?' },
  },
  {
    id: 'sorry', emoji: '😅', category: 'Greetings',
    word: { en: 'Sorry', fr: 'Désolé', es: 'Lo siento' },
    example: { en: "Sorry, I'm late.", fr: 'Désolé, je suis en retard.', es: 'Lo siento, llego tarde.' },
  },
  {
    id: 'goodbye', emoji: '🚪', category: 'Greetings',
    word: { en: 'Goodbye', fr: 'Au revoir', es: 'Adiós' },
    example: { en: 'Goodbye, see you tomorrow!', fr: 'Au revoir, à demain !', es: '¡Adiós, hasta mañana!' },
  },
  {
    id: 'goodnight', emoji: '🌙', category: 'Greetings',
    word: { en: 'Good night', fr: 'Bonne nuit', es: 'Buenas noches' },
    example: { en: 'Good night, sleep well!', fr: 'Bonne nuit, dors bien !', es: '¡Buenas noches, que duermas bien!' },
  },

  // Food
  {
    id: 'water', emoji: '💧', category: 'Food',
    word: { en: 'Water', fr: 'Eau', es: 'Agua' },
    example: { en: 'I drink water every day.', fr: "Je bois de l'eau tous les jours.", es: 'Bebo agua todos los días.' },
  },
  {
    id: 'coffee', emoji: '☕', category: 'Food',
    word: { en: 'Coffee', fr: 'Café', es: 'Café' },
    example: { en: 'I need a coffee.', fr: "J'ai besoin d'un café.", es: 'Necesito un café.' },
  },
  {
    id: 'apple', emoji: '🍎', category: 'Food',
    word: { en: 'Apple', fr: 'Pomme', es: 'Manzana' },
    example: { en: 'This apple is red.', fr: 'Cette pomme est rouge.', es: 'Esta manzana es roja.' },
  },
  {
    id: 'bread', emoji: '🍞', category: 'Food',
    word: { en: 'Bread', fr: 'Pain', es: 'Pan' },
    example: { en: 'I buy bread at the bakery.', fr: "J'achète du pain à la boulangerie.", es: 'Compro pan en la panadería.' },
  },
  {
    id: 'chicken', emoji: '🍗', category: 'Food',
    word: { en: 'Chicken', fr: 'Poulet', es: 'Pollo' },
    example: { en: 'I eat chicken with rice.', fr: 'Je mange du poulet avec du riz.', es: 'Como pollo con arroz.' },
  },
  {
    id: 'delicious', emoji: '😋', category: 'Food',
    word: { en: 'Delicious', fr: 'Délicieux', es: 'Delicioso' },
    example: { en: 'This food is delicious!', fr: 'Ce plat est délicieux !', es: '¡Esta comida está deliciosa!' },
  },
  {
    id: 'hungry', emoji: '🤤', category: 'Food',
    word: { en: 'To be hungry', fr: 'Avoir faim', es: 'Tener hambre' },
    example: { en: 'I am hungry.', fr: "J'ai faim.", es: 'Tengo hambre.' },
  },

  // Places & travel
  {
    id: 'house', emoji: '🏠', category: 'Places',
    word: { en: 'House', fr: 'Maison', es: 'Casa' },
    example: { en: 'My house is small.', fr: 'Ma maison est petite.', es: 'Mi casa es pequeña.' },
  },
  {
    id: 'school', emoji: '🏫', category: 'Places',
    word: { en: 'School', fr: 'École', es: 'Escuela' },
    example: { en: 'My school is near here.', fr: "Mon école est près d'ici.", es: 'Mi escuela está cerca de aquí.' },
  },
  {
    id: 'airport', emoji: '✈️', category: 'Travel',
    word: { en: 'Airport', fr: 'Aéroport', es: 'Aeropuerto' },
    example: { en: 'Where is the airport?', fr: "Où est l'aéroport ?", es: '¿Dónde está el aeropuerto?' },
  },
  {
    id: 'car', emoji: '🚗', category: 'Travel',
    word: { en: 'Car', fr: 'Voiture', es: 'Coche' },
    example: { en: 'I drive my car to work.', fr: 'Je conduis ma voiture au travail.', es: 'Conduzco mi coche al trabajo.' },
  },
  {
    id: 'bus', emoji: '🚌', category: 'Travel',
    word: { en: 'Bus', fr: 'Autobus', es: 'Autobús' },
    example: { en: 'The bus is late.', fr: "L'autobus est en retard.", es: 'El autobús llega tarde.' },
  },
  {
    id: 'where', emoji: '📍', category: 'Travel',
    word: { en: 'Where?', fr: 'Où ?', es: '¿Dónde?' },
    example: { en: 'Where is the bathroom?', fr: 'Où sont les toilettes ?', es: '¿Dónde está el baño?' },
  },

  // Daily life & work
  {
    id: 'work', emoji: '💼', category: 'Work',
    word: { en: 'Work', fr: 'Travail', es: 'Trabajo' },
    example: { en: 'I start work at nine.', fr: 'Je commence le travail à neuf heures.', es: 'Empiezo el trabajo a las nueve.' },
  },
  {
    id: 'money', emoji: '💵', category: 'Work',
    word: { en: 'Money', fr: 'Argent', es: 'Dinero' },
    example: { en: 'I save money every month.', fr: "J'économise de l'argent chaque mois.", es: 'Ahorro dinero cada mes.' },
  },
  {
    id: 'expensive', emoji: '💸', category: 'Shopping',
    word: { en: 'Expensive', fr: 'Cher', es: 'Caro' },
    example: { en: 'This is too expensive.', fr: "C'est trop cher.", es: 'Esto es demasiado caro.' },
  },
  {
    id: 'time', emoji: '⏰', category: 'Daily life',
    word: { en: 'Time', fr: 'Temps', es: 'Tiempo' },
    example: { en: "I don't have time.", fr: "Je n'ai pas le temps.", es: 'No tengo tiempo.' },
  },
  {
    id: 'phone', emoji: '📱', category: 'Daily life',
    word: { en: 'Phone', fr: 'Téléphone', es: 'Teléfono' },
    example: { en: 'My phone has no battery.', fr: "Mon téléphone n'a plus de batterie.", es: 'Mi teléfono no tiene batería.' },
  },
  {
    id: 'book', emoji: '📚', category: 'Daily life',
    word: { en: 'Book', fr: 'Livre', es: 'Libro' },
    example: { en: 'I am reading a good book.', fr: 'Je lis un bon livre.', es: 'Estoy leyendo un buen libro.' },
  },
  {
    id: 'doctor', emoji: '🩺', category: 'Daily life',
    word: { en: 'Doctor', fr: 'Médecin', es: 'Médico' },
    example: { en: 'I need to see a doctor.', fr: 'Je dois voir un médecin.', es: 'Necesito ver a un médico.' },
  },
  {
    id: 'help', emoji: '🆘', category: 'Daily life',
    word: { en: 'Help', fr: 'Aide', es: 'Ayuda' },
    example: { en: 'Can you help me?', fr: "Peux-tu m'aider ?", es: '¿Puedes ayudarme?' },
  },

  // People
  {
    id: 'friend', emoji: '🤝', category: 'People',
    word: { en: 'Friend', fr: 'Ami', es: 'Amigo' },
    example: { en: 'She is my best friend.', fr: "C'est ma meilleure amie.", es: 'Ella es mi mejor amiga.' },
  },
  {
    id: 'family', emoji: '👨‍👩‍👧', category: 'People',
    word: { en: 'Family', fr: 'Famille', es: 'Familia' },
    example: { en: 'I love my family.', fr: "J'aime ma famille.", es: 'Quiero a mi familia.' },
  },

  // Feelings
  {
    id: 'happy', emoji: '😄', category: 'Feelings',
    word: { en: 'Happy', fr: 'Heureux', es: 'Feliz' },
    example: { en: 'I am happy today.', fr: "Je suis heureux aujourd'hui.", es: 'Estoy feliz hoy.' },
  },
  {
    id: 'tired', emoji: '😴', category: 'Feelings',
    word: { en: 'Tired', fr: 'Fatigué', es: 'Cansado' },
    example: { en: 'I am very tired.', fr: 'Je suis très fatigué.', es: 'Estoy muy cansado.' },
  },

  // Weather
  {
    id: 'cold', emoji: '🥶', category: 'Weather',
    word: { en: 'Cold', fr: 'Froid', es: 'Frío' },
    example: { en: 'It is cold outside.', fr: 'Il fait froid dehors.', es: 'Hace frío afuera.' },
  },
  {
    id: 'rain', emoji: '🌧️', category: 'Weather',
    word: { en: 'Rain', fr: 'Pluie', es: 'Lluvia' },
    example: { en: 'I love the sound of the rain.', fr: "J'aime le bruit de la pluie.", es: 'Me encanta el sonido de la lluvia.' },
  },
  {
    id: 'sun', emoji: '☀️', category: 'Weather',
    word: { en: 'Sun', fr: 'Soleil', es: 'Sol' },
    example: { en: 'The sun is shining.', fr: 'Le soleil brille.', es: 'El sol brilla.' },
  },

  // Verbs
  {
    id: 'learn', emoji: '🧠', category: 'Verbs',
    word: { en: 'To learn', fr: 'Apprendre', es: 'Aprender' },
    example: { en: 'I learn something new every day.', fr: "J'apprends quelque chose de nouveau chaque jour.", es: 'Aprendo algo nuevo cada día.' },
  },
  {
    id: 'speak', emoji: '🗣️', category: 'Verbs',
    word: { en: 'To speak', fr: 'Parler', es: 'Hablar' },
    example: { en: 'I want to speak with confidence.', fr: 'Je veux parler avec assurance.', es: 'Quiero hablar con confianza.' },
  },
];

export function findConcept(id: string): Concept | undefined {
  return CONCEPTS.find((c) => c.id === id);
}
