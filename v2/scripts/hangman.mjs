export const MOVIES = {
  dragon: { title: 'How to Train Your Dragon', password: 'HTTYD', clue: 'An unlikely friendship. A very unusual flying companion.' },
  odyssey: { title: 'The Odyssey', password: 'TO', clue: 'A long journey home. A hero who really needs a holiday.' },
  ballerina: { title: 'Ballerina', password: 'B', clue: 'Graceful footwork. A very ungraceful underworld. Think John Wick.' },
};
export class MovieHangman {
  constructor(movieId = 'dragon', guessed = []) {
    this.movieId = MOVIES[movieId] ? movieId : 'dragon';
    this.guessed = new Set((Array.isArray(guessed) ? guessed : []).filter(letter => typeof letter === 'string' && letter.length === 1 && letter >= 'A' && letter <= 'Z'));
    this.freeVowel = this.letters.find(letter => 'AEIOU'.includes(letter));
    if (this.freeVowel) this.guessed.add(this.freeVowel);
  }
  get movie() { return MOVIES[this.movieId]; }
  get letters() { return [...new Set(this.movie.title.toUpperCase().split('').filter(char => char >= 'A' && char <= 'Z'))]; }
  get wrong() { return [...this.guessed].filter(letter => !this.letters.includes(letter)); }
  get won() { return this.letters.every(letter => this.guessed.has(letter)); }
  get lost() { return this.wrong.length >= 5 && !this.won; }
  guess(letter) { letter = String(letter).toUpperCase(); if (this.won || this.lost || letter.length !== 1 || letter < 'A' || letter > 'Z') return; this.guessed.add(letter); }
  nextMovie(random = Math.random) { const choices = ['odyssey', 'ballerina'].filter(id => id !== this.movieId); return choices[Math.min(choices.length - 1, Math.floor(random() * choices.length))]; }
  snapshot() { return { movieId: this.movieId, guessed: [...this.guessed] }; }
}
