// Spelled as alternatives: V8 misses the last character when these stand in one [class] before $.
const JOINT = /(?:\p{Extended_Pictographic}|\p{Emoji_Modifier}|\ufe0f)$/u;
/** Remove invisible formatting before reading a name; never substitute look-alike letters. A joined emoji keeps its joints. */
export const cleanNameInput = text => text.replace(/[\p{Default_Ignorable_Code_Point}\p{Cf}]/gu, (mark, at, all) =>
  (mark === '\u200d' || mark === '\ufe0f') && JOINT.test(all.slice(0, at)) ? mark : '');
export const nameQuery = text => cleanNameInput(text).trim().replace(/^\$(?=\p{L})/u, '');
const TWIN = /[ΑΒΕΖΗΙΚΜΝΟΡΤΥΧαβεικνορτυχωАВЕКМНОРСТХаеорсухіјѕӏ]/u;
/** A word that mixes those letters with Latin ones, or is made of nothing else. An ordinary Russian or Greek word is not. */
export const lookalikeName = text => (text.match(/\p{L}+/gu) ?? []).some(word =>
  TWIN.test(word) && (/\p{Script=Latin}/u.test(word) || [...word].every(letter => TWIN.test(letter))));
export const lookalikeNote = 'This name uses letters that look like others.';
