import { DEFAULT_SURF_TARGET } from './surf.mjs';
export const GAME_CONFIG = {
  surfTarget: DEFAULT_SURF_TARGET,
  // Add your country-code phone number here before sharing the finished gift.
  // An empty value uses WhatsApp's contact/share picker instead.
  whatsappNumber: '',
  whatsappMessage: 'Hoa & Sahib Together Forever!! We reached Oakwood Island. Our wedding adventure is complete!',
  signalLabel: 'SEND THE SECRET MESSAGE ↗',
  signalInstructions: 'Choose Sandeep from your WhatsApp contacts, then tap Send. The message is already written for you.',
  giftMessage: [
    'Dear Hoa & Sahib,',
    "I'm still reeling from your wedding. Even now, three days later, vivid images from those beautiful few days come back to me. I picture Sahib going from table to table engaging with everyone at that elegant dinner, Hoa in that beautiful red dress at the villa, and, most special of all, the two of you in your wedding attire, with the sea in the background and the absolutely perfect weather!",
    'Such a beautiful wedding it was!',
    "But knowing the two of you, I have little doubt that you'll have a marriage that's even more beautiful than your wedding. And that's saying something!",
    'Thank you for giving me the privilege of raising a toast to the two of you. As much as I enjoyed doing it, there are still a few things I\'d love for you both to know.',
    '**Sahib,**',
    "Having known you for half my life, I truly believe you're a 200% kind of guy, 100% humour and 100% heart. I don't know anyone who is more fun to be around or who goes out of their way for others as much as you do.",
    "There was something in my notes that I never got around to saying during the toast. I thank my stars every day that we were in the EdBoard together, because otherwise, I would've had a massive brother-shaped hole in my life.",
    '**Hoa,**',
    "I remember how anxious and excited I was to meet you for the first time in Leipzig. Strangely enough, I remember how I felt before meeting you, but I can't quite remember what it felt like to have just met you. And I think that's because you so naturally felt like someone I'd known and trusted since forever.",
    'Every time we meet, I walk away admiring your curiosity and meticulousness a little more. I mean, just look at the thought and care that went into every little detail of the wedding. Hoa, you really did pull off the wedding of the decade!',
    '**And to the two of you,**',
    "The more time I spend with you both, the more I fall in love with the idea of love itself. There is something so beautiful about how much you enjoy each other's company and how you find silly fun in the sweet nothings of life.",
    'I hope that no matter where life takes you, you never stop finding joy in the littlest of things.',
    'Congratulations!!!',
    'With lots of love,\nSandeep',
  ].join(String.fromCharCode(10, 10)),
  giftReveal: [
    "Now, did you really think I'd make you play an entire game just to read a letter?",
    'Click the button below, send me the message, and your real wedding gift will be on its way!',
  ].join(String.fromCharCode(10, 10)),
};
export function whatsappLink(number = GAME_CONFIG.whatsappNumber, message = GAME_CONFIG.whatsappMessage) {
  const digits = String(number).split('').filter(char => char >= '0' && char <= '9').join('');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
