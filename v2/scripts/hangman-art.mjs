export function hangmanMarkup(mistakes) {
  const count = Math.max(0, Math.min(5, Math.floor(Number(mistakes) || 0)));
  const parts = [
    '<circle data-part="head" cx="214" cy="54" r="12" fill="#fff5dc"/>',
    '<path data-part="body" d="M214 66V111"/>',
    '<path data-part="left-arm" d="M214 80L193 97"/>',
    '<path data-part="right-arm" d="M214 80L235 97"/>',
    '<path data-part="legs" d="M214 111L197 144M214 111L232 144"/>',
  ];
  return '<svg viewBox="76 10 206 165" role="img" aria-label="Hangman drawing: '+count+' of 5 wrong guesses" xmlns="http://www.w3.org/2000/svg"><rect width="384" height="180" fill="#e5dfcb"/><path d="M84 166H270M114 166V19H214V41M114 49L143 19" fill="none" stroke="#8d7b65" stroke-width="7"/><g fill="none" stroke="#6e5b73" stroke-width="4" stroke-linecap="round">'+parts.slice(0,count).join('')+'</g></svg>';
}
