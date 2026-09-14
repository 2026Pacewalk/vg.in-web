/**
 * Invitation languages.
 *
 * Keys are the English source strings (gettext style) rather than invented
 * ids. That keeps the templates readable — `t('Our ceremonies')` says what it
 * renders — and means an untranslated string falls back to sensible English
 * instead of showing a raw key to a guest.
 *
 * The trade-off: editing an English string orphans its translations. That is
 * the right way round for this project, because the English copy is the
 * reference the couple proofreads.
 */

export type Lang = 'en' | 'hi' | 'pa' | 'ta';

export interface LanguageMeta {
  code: Lang;
  /** English name, for the dashboard. */
  name: string;
  /** Endonym, for the guest-facing switch — a Tamil reader looks for தமிழ். */
  native: string;
  /** Which font stack and Intl locale this language needs. */
  script: 'latin' | 'deva' | 'guru' | 'taml';
  locale: string;
}

export const LANGUAGES: LanguageMeta[] = [
  { code: 'en', name: 'English', native: 'English', script: 'latin', locale: 'en-IN' },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी', script: 'deva', locale: 'hi-IN' },
  { code: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ', script: 'guru', locale: 'pa-IN' },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்', script: 'taml', locale: 'ta-IN' },
];

export const isLang = (v: unknown): v is Lang =>
  typeof v === 'string' && LANGUAGES.some((l) => l.code === v);

export const langMeta = (code: Lang): LanguageMeta =>
  LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];

type Dict = Record<string, string>;

const hi: Dict = {
  // --- cover & gate ---
  'You are invited': 'आप सादर आमंत्रित हैं',
  'Save the date': 'तारीख़ याद रखिए',
  'Together with their families': 'अपने परिवारों सहित',
  'With the blessings of': 'के आशीर्वाद से',
  'Break the seal': 'मुहर तोड़िए',
  'Draw the curtains': 'परदा उठाइए',
  'Tap to open': 'खोलने के लिए छुएँ',
  'View Events': 'कार्यक्रम देखें',
  'Open the invitation': 'निमंत्रण खोलिए',

  // --- countdown ---
  'Counting every moment': 'हर पल गिन रहे हैं',
  'Until then': 'तब तक',
  Days: 'दिन',
  Hours: 'घंटे',
  Minutes: 'मिनट',
  Seconds: 'सेकंड',
  'The hour has come.': 'वह घड़ी आ गई।',
  'Today.': 'आज।',
  'Today is the day.': 'आज वही दिन है।',
  'Today is the day. Come as you are.': 'आज वही दिन है। जैसे हैं वैसे आ जाइए।',
  'Today, by His grace.': 'आज, उनकी कृपा से।',
  'Alhamdulillah — today is the day.': 'अल्हम्दुलिल्लाह — आज वही दिन है।',
  'Tonight the curtain rises.': 'आज रात परदा उठेगा।',

  // --- story ---
  'How we met': 'हमारी पहली मुलाक़ात',
  'How it began': 'शुरुआत कैसे हुई',
  'How it happened': 'यह सब कैसे हुआ',
  'The short version': 'संक्षेप में',
  'Bits of the last six years': 'बीते छह साल की झलकियाँ',
  'From the archive': 'यादों के पन्नों से',
  'You are invited to the wedding of': 'आप सादर आमंत्रित हैं विवाह में',
  'Open the envelope': 'लिफ़ाफ़ा खोलें',
  'Act': 'अंक',
  'Frame': 'फ़्रेम',
  'In their words': 'उन्हीं के शब्दों में',
  'Along the way': 'इस सफ़र में',
  'Meet the couple': 'वर-वधू से मिलिए',

  // --- ceremonies ---
  'Our ceremonies': 'हमारी रस्में',
  'The ceremonies': 'रस्में',
  'The celebration': 'समारोह',
  'All ceremonies': 'सभी रस्में',
  Schedule: 'कार्यक्रम',
  'The schedule': 'कार्यक्रम',
  'The itinerary': 'दिनचर्या',
  'The programme': 'कार्यक्रम-सूची',
  'The days': 'दिन',
  'What happens when': 'कब क्या होगा',
  'In four acts': 'चार अंकों में',
  'Three gatherings': 'तीन आयोजन',
  'Four gatherings': 'चार आयोजन',
  'Five days': 'पाँच दिन',
  'Five days of celebration': 'पाँच दिन का उत्सव',
  Muhurtham: 'मुहूर्त',
  'This evening&rsquo;s performance': 'आज शाम की प्रस्तुति',
  'Unroll any scroll for directions and details.': 'किसी भी पत्र को खोलिए — पता और ब्योरा मिलेगा।',

  // --- gallery ---
  'Our gallery wall': 'हमारी तस्वीरें',
  Photographs: 'तस्वीरें',
  'The photographs': 'तस्वीरें',
  Moments: 'पल',
  Stills: 'झलकियाँ',
  'Scroll the strip →': 'आगे सरकाइए →',

  // --- essentials ---
  'Guest essentials': 'ज़रूरी जानकारी',
  'Good to know': 'जानने योग्य बातें',
  'Notes for you': 'आपके लिए कुछ बातें',
  'House notes': 'घर की बातें',
  'For our guests': 'हमारे मेहमानों के लिए',
  'Everything else': 'बाक़ी सब',
  Details: 'विवरण',
  'Getting there': 'कैसे पहुँचें',
  'If you insist on a gift': 'अगर उपहार देना ही है',

  // --- rsvp ---
  'Kindly respond': 'कृपया उत्तर दें',
  'Will you attend?': 'क्या आप आ रहे हैं?',
  'Will you be there?': 'क्या आप आएँगे?',
  'Will you come?': 'आप आएँगे न?',
  'Will you join us?': 'क्या आप हमारे साथ होंगे?',
  'Tell us you are coming': 'बताइए कि आप आ रहे हैं',
  'Let us know': 'हमें बताइए',
  'Let them know': 'उन्हें बताइए',
  Respond: 'उत्तर दीजिए',
  'Reserve your seat': 'अपनी जगह सुरक्षित कीजिए',
  'Full name': 'पूरा नाम',
  'Your name': 'आपका नाम',
  'Phone number': 'फ़ोन नंबर',
  'Number of guests': 'कितने लोग आएँगे',
  'Which ceremonies will you join?': 'आप किन रस्मों में शामिल होंगे?',
  'Joyfully accept': 'सहर्ष स्वीकार',
  'Regretfully decline': 'क्षमा करें, नहीं आ सकेंगे',
  'Blessings, wishes, or a song request': 'आशीर्वाद, शुभकामनाएँ, या कोई गाना',
  'Send our RSVP': 'उत्तर भेजिए',
  'Sending…': 'भेजा जा रहा है…',

  // --- extras ---
  'Cannot travel?': 'आ नहीं पा रहे?',
  'Weather on the day': 'उस दिन का मौसम',
  'Get directions': 'रास्ता देखें',
  'Open in Maps': 'मैप्स में खोलें',
  Directions: 'रास्ता',
  'Add to calendar': 'कैलेंडर में जोड़ें',
  'Watch live': 'लाइव देखिए',
  'We are streaming the ceremony for everyone far away.':
    'जो दूर हैं उनके लिए हम रस्म का सीधा प्रसारण कर रहे हैं।',
  City: 'शहर',
  Date: 'तारीख़',
  Place: 'स्थान',
  Status: 'स्थिति',
  'Blessings from our guests': 'मेहमानों के आशीर्वाद',

  // --- closing ---
  'Today we become one. Thank you for being here.':
    'आज हम एक होते हैं। आपके आने के लिए धन्यवाद।',
  'You make this moment complete.': 'आपसे ही यह पल पूरा होता है।',
  'Thank you for being part of it.': 'इसका हिस्सा बनने के लिए धन्यवाद।',
  'Your duaas mean everything to us.': 'आपकी दुआएँ हमारे लिए सब कुछ हैं।',
  'Langar is served after the Anand Karaj.': 'आनंद कारज के बाद लंगर होगा।',
  'Breakfast follows the muhurtham. Do stay.': 'मुहूर्त के बाद अल्पाहार है। रुकिएगा ज़रूर।',
  'Bring your appetite and your dancing shoes.': 'भूख और नाचने का मन साथ लाइए।',

  // --- added: strings found by the unwrapped-text scan ---
  and: 'और',
  Map: 'नक्शा',
  Open: 'खोलिए',
  RSVP: 'उत्तर दें',
  'RSVP Now': 'अभी उत्तर दें',
  'Kindly respond by': 'कृपया इस तारीख़ तक उत्तर दें',
  'A few things to know': 'कुछ ज़रूरी बातें',
  'A note from the players': 'कलाकारों की ओर से',
  'A few moments': 'कुछ पल',
  'A love story': 'एक प्रेम कहानी',
  'A few of our favourite days': 'हमारे कुछ प्रिय दिन',
  'Lift the garland': 'माला उठाइए',
  'Ring the bells': 'घंटियाँ बजाइए',
  'Travel desk —': 'यात्रा सहायता —',
  'Five days, six ceremonies. Come to what you can — nobody is counting.': 'पाँच दिन, छह रस्में। जितनी में आ सकें, आइए — कोई गिनती नहीं रख रहा।',
  'Truly, there is no obligation. But people keep asking, so here it is.': 'सच में, कोई ज़रूरत नहीं। पर लोग पूछते रहते हैं, इसलिए यह रहा।',
  'A slow weekend rather than a schedule. Come to what you can.': 'कार्यक्रम कम, इत्मीनान ज़्यादा। जितने में आ सकें, आइए।',
  'A few practical things': 'कुछ काम की बातें',
  'open in Maps': 'मैप्स में खोलें',
  'Add it to your calendar so it is not lost in the chat.': 'कैलेंडर में डाल लीजिए, ताकि चैट में खो न जाए।',
  'The wedding day': 'विवाह का दिन',
  'A message for the couple': 'वर-वधू के लिए संदेश',
  'Reveal the date': 'तारीख़ देखिए',
  'request the pleasure of your company': 'आपकी उपस्थिति प्रार्थनीय है',
  'Pull the rope to light our celebration': 'रस्सी खींचिए और दीये जलाइए',
  'Tap the lotus to join us': 'कमल को छूइए और भीतर आइए',
  'Pull the tassel to light the diyas': 'दीये जलाने के लिए झालर खींचिए',
  'Tap the lotus to open the invitation': 'निमंत्रण खोलने के लिए कमल को छूइए',
  'Walk the seven rounds': 'सात फेरे लीजिए',
  'Walk the seven rounds to open the invitation': 'निमंत्रण खोलने के लिए सात फेरे लीजिए',
  'The seven rounds are walked — step inside': 'सात फेरे पूरे हुए — भीतर पधारिए',
  'We are getting married': 'हम शादी कर रहे हैं',
  'scroll': 'नीचे देखें',
  'Us': 'हम',
  'Our forever begins': 'हमारा हमेशा का साथ शुरू होता है',
  'You’re invited!': 'आप आमंत्रित हैं!',
  'Moments to Remember': 'यादगार पल',
  'Four frames, a thousand feelings': 'चार तस्वीरें, हज़ार एहसास',
  'The Celebration': 'उत्सव',
  'We would be delighted to have you with us': 'आपके आने से हमें बहुत ख़ुशी होगी',
  'Save the Date': 'तारीख़ याद रखें',
  'Tap the seal to open': 'खोलने के लिए मुहर छुएँ',
  'Countdown': 'उलटी गिनती',
  'The celebrations have begun': 'उत्सव शुरू हो चुका है',
  'Wedding': 'विवाह',
  'Celebrations': 'उत्सव',
  'A Day of Love & Togetherness': 'प्रेम और साथ का एक दिन',
  'Together we celebrate': 'हम साथ मिलकर जश्न मनाएँ',
  'Our Story': 'हमारी कहानी',
  'Our story continues': 'हमारी कहानी जारी है',
  'We would be delighted to celebrate with you.': 'आपके साथ जश्न मनाकर हमें बहुत ख़ुशी होगी।',
  'Send Response': 'जवाब भेजें',
  'We can’t wait to celebrate with you!': 'आपके साथ जश्न मनाने का हमें बेसब्री से इंतज़ार है!',

  // --- guest information, map, calendars, email ---
  'Other calendars': 'दूसरे कैलेंडर',
  'Venue map': 'स्थल का नक्शा',
  'Map of the venue': 'स्थल का नक्शा',
  'Open in Google Maps': 'Google Maps में खोलें',
  'Dress code': 'पहनावा',
  Women: 'महिलाएँ',
  Men: 'पुरुष',
  'Where to stay': 'कहाँ ठहरें',
  Gifts: 'उपहार',
  'Email (optional)': 'ईमेल (वैकल्पिक)',
  'Please enter a valid email address.': 'कृपया सही ईमेल पता लिखें।',
  'With gratitude': 'आभार सहित',
  'This celebration has passed': 'यह उत्सव बीत चुका है',
  'Thank you for the blessings. This invitation is now kept private for the family.':
    'आशीर्वाद के लिए धन्यवाद। यह निमंत्रण अब परिवार के लिए निजी रखा गया है।',
  'Visit VideoGiri': 'VideoGiri देखें',
  'The engagement': 'सगाई',
  'The birthday party': 'जन्मदिन की पार्टी',
  'The anniversary celebration': 'सालगिरह का उत्सव',
  'The housewarming': 'गृह प्रवेश',
  'The baby shower': 'गोद भराई',
};

const pa: Dict = {
  // --- cover & gate ---
  'You are invited': 'ਤੁਹਾਨੂੰ ਸਨੇਹ ਸਹਿਤ ਸੱਦਾ ਹੈ',
  'Save the date': 'ਤਾਰੀਖ਼ ਯਾਦ ਰੱਖੋ',
  'Together with their families': 'ਆਪਣੇ ਪਰਿਵਾਰਾਂ ਸਮੇਤ',
  'With the blessings of': 'ਦੇ ਆਸ਼ੀਰਵਾਦ ਨਾਲ',
  'Break the seal': 'ਮੋਹਰ ਖੋਲ੍ਹੋ',
  'Draw the curtains': 'ਪਰਦਾ ਚੁੱਕੋ',
  'Tap to open': 'ਖੋਲ੍ਹਣ ਲਈ ਛੂਹੋ',
  'View Events': 'ਪ੍ਰੋਗਰਾਮ ਵੇਖੋ',
  'Open the invitation': 'ਸੱਦਾ ਖੋਲ੍ਹੋ',

  // --- countdown ---
  'Counting every moment': 'ਹਰ ਪਲ ਗਿਣ ਰਹੇ ਹਾਂ',
  'Until then': 'ਉਦੋਂ ਤੱਕ',
  Days: 'ਦਿਨ',
  Hours: 'ਘੰਟੇ',
  Minutes: 'ਮਿੰਟ',
  Seconds: 'ਸਕਿੰਟ',
  'The hour has come.': 'ਉਹ ਘੜੀ ਆ ਗਈ।',
  'Today.': 'ਅੱਜ।',
  'Today is the day.': 'ਅੱਜ ਉਹੀ ਦਿਨ ਹੈ।',
  'Today is the day. Come as you are.': 'ਅੱਜ ਉਹੀ ਦਿਨ ਹੈ। ਜਿਵੇਂ ਹੋ ਉਵੇਂ ਆ ਜਾਓ।',
  'Today, by His grace.': 'ਅੱਜ, ਉਸ ਦੀ ਮਿਹਰ ਨਾਲ।',
  'Alhamdulillah — today is the day.': 'ਅਲਹਮਦੁਲਿੱਲਾਹ — ਅੱਜ ਉਹੀ ਦਿਨ ਹੈ।',
  'Tonight the curtain rises.': 'ਅੱਜ ਰਾਤ ਪਰਦਾ ਉੱਠੇਗਾ।',

  // --- story ---
  'How we met': 'ਸਾਡੀ ਪਹਿਲੀ ਮੁਲਾਕਾਤ',
  'How it began': 'ਸ਼ੁਰੂਆਤ ਕਿਵੇਂ ਹੋਈ',
  'How it happened': 'ਇਹ ਸਭ ਕਿਵੇਂ ਹੋਇਆ',
  'The short version': 'ਸੰਖੇਪ ਵਿੱਚ',
  'Bits of the last six years': 'ਪਿਛਲੇ ਛੇ ਸਾਲਾਂ ਦੀਆਂ ਝਲਕਾਂ',
  'From the archive': 'ਯਾਦਾਂ ਦੇ ਪੰਨਿਆਂ ਵਿੱਚੋਂ',
  'You are invited to the wedding of': 'ਤੁਹਾਨੂੰ ਸਾਦਰ ਸੱਦਾ ਹੈ ਵਿਆਹ ਵਿੱਚ',
  'Open the envelope': 'ਲਿਫ਼ਾਫ਼ਾ ਖੋਲ੍ਹੋ',
  'Act': 'ਅੰਕ',
  'Frame': 'ਫ੍ਰੇਮ',
  'In their words': 'ਉਨ੍ਹਾਂ ਦੇ ਆਪਣੇ ਸ਼ਬਦਾਂ ਵਿੱਚ',
  'Along the way': 'ਇਸ ਸਫ਼ਰ ਵਿੱਚ',
  'Meet the couple': 'ਜੋੜੀ ਨਾਲ ਮਿਲੋ',

  // --- ceremonies ---
  'Our ceremonies': 'ਸਾਡੀਆਂ ਰਸਮਾਂ',
  'The ceremonies': 'ਰਸਮਾਂ',
  'The celebration': 'ਸਮਾਗਮ',
  'All ceremonies': 'ਸਾਰੀਆਂ ਰਸਮਾਂ',
  Schedule: 'ਪ੍ਰੋਗਰਾਮ',
  'The schedule': 'ਪ੍ਰੋਗਰਾਮ',
  'The itinerary': 'ਦਿਨ ਦਾ ਵੇਰਵਾ',
  'The programme': 'ਪ੍ਰੋਗਰਾਮ-ਸੂਚੀ',
  'The days': 'ਦਿਨ',
  'What happens when': 'ਕਦੋਂ ਕੀ ਹੋਵੇਗਾ',
  'In four acts': 'ਚਾਰ ਹਿੱਸਿਆਂ ਵਿੱਚ',
  'Three gatherings': 'ਤਿੰਨ ਸਮਾਗਮ',
  'Four gatherings': 'ਚਾਰ ਸਮਾਗਮ',
  'Five days': 'ਪੰਜ ਦਿਨ',
  'Five days of celebration': 'ਪੰਜ ਦਿਨਾਂ ਦਾ ਜਸ਼ਨ',
  Muhurtham: 'ਮੁਹੂਰਤ',
  'This evening&rsquo;s performance': 'ਅੱਜ ਸ਼ਾਮ ਦੀ ਪੇਸ਼ਕਾਰੀ',
  'Unroll any scroll for directions and details.':
    'ਕੋਈ ਵੀ ਪੱਤਰ ਖੋਲ੍ਹੋ — ਪਤਾ ਤੇ ਵੇਰਵਾ ਮਿਲੇਗਾ।',

  // --- gallery ---
  'Our gallery wall': 'ਸਾਡੀਆਂ ਤਸਵੀਰਾਂ',
  Photographs: 'ਤਸਵੀਰਾਂ',
  'The photographs': 'ਤਸਵੀਰਾਂ',
  Moments: 'ਪਲ',
  Stills: 'ਝਲਕਾਂ',
  'Scroll the strip →': 'ਅੱਗੇ ਸਰਕਾਓ →',

  // --- essentials ---
  'Guest essentials': 'ਜ਼ਰੂਰੀ ਜਾਣਕਾਰੀ',
  'Good to know': 'ਜਾਣਨ ਵਾਲੀਆਂ ਗੱਲਾਂ',
  'Notes for you': 'ਤੁਹਾਡੇ ਲਈ ਕੁਝ ਗੱਲਾਂ',
  'House notes': 'ਘਰ ਦੀਆਂ ਗੱਲਾਂ',
  'For our guests': 'ਸਾਡੇ ਮਹਿਮਾਨਾਂ ਲਈ',
  'Everything else': 'ਬਾਕੀ ਸਭ',
  Details: 'ਵੇਰਵਾ',
  'Getting there': 'ਕਿਵੇਂ ਪਹੁੰਚਣਾ ਹੈ',
  'If you insist on a gift': 'ਜੇ ਤੋਹਫ਼ਾ ਦੇਣਾ ਹੀ ਹੈ',

  // --- rsvp ---
  'Kindly respond': 'ਕਿਰਪਾ ਕਰਕੇ ਜਵਾਬ ਦਿਓ',
  'Will you attend?': 'ਕੀ ਤੁਸੀਂ ਆ ਰਹੇ ਹੋ?',
  'Will you be there?': 'ਕੀ ਤੁਸੀਂ ਆਓਗੇ?',
  'Will you come?': 'ਤੁਸੀਂ ਆਓਗੇ ਨਾ?',
  'Will you join us?': 'ਕੀ ਤੁਸੀਂ ਸਾਡੇ ਨਾਲ ਹੋਵੋਗੇ?',
  'Tell us you are coming': 'ਦੱਸੋ ਕਿ ਤੁਸੀਂ ਆ ਰਹੇ ਹੋ',
  'Let us know': 'ਸਾਨੂੰ ਦੱਸੋ',
  'Let them know': 'ਉਨ੍ਹਾਂ ਨੂੰ ਦੱਸੋ',
  Respond: 'ਜਵਾਬ ਦਿਓ',
  'Reserve your seat': 'ਆਪਣੀ ਥਾਂ ਰਾਖਵੀਂ ਕਰੋ',
  'Full name': 'ਪੂਰਾ ਨਾਮ',
  'Your name': 'ਤੁਹਾਡਾ ਨਾਮ',
  'Phone number': 'ਫ਼ੋਨ ਨੰਬਰ',
  'Number of guests': 'ਕਿੰਨੇ ਜਣੇ ਆ ਰਹੇ ਹੋ',
  'Which ceremonies will you join?': 'ਤੁਸੀਂ ਕਿਹੜੀਆਂ ਰਸਮਾਂ ਵਿੱਚ ਸ਼ਾਮਲ ਹੋਵੋਗੇ?',
  'Joyfully accept': 'ਖ਼ੁਸ਼ੀ ਨਾਲ ਹਾਂ',
  'Regretfully decline': 'ਮਾਫ਼ ਕਰਨਾ, ਨਹੀਂ ਆ ਸਕਾਂਗੇ',
  'Blessings, wishes, or a song request': 'ਆਸ਼ੀਰਵਾਦ, ਸ਼ੁਭਕਾਮਨਾਵਾਂ, ਜਾਂ ਕੋਈ ਗੀਤ',
  'Send our RSVP': 'ਜਵਾਬ ਭੇਜੋ',
  'Sending…': 'ਭੇਜਿਆ ਜਾ ਰਿਹਾ ਹੈ…',

  // --- extras ---
  'Cannot travel?': 'ਆ ਨਹੀਂ ਸਕਦੇ?',
  'Weather on the day': 'ਉਸ ਦਿਨ ਦਾ ਮੌਸਮ',
  'Get directions': 'ਰਾਹ ਵੇਖੋ',
  'Open in Maps': 'ਮੈਪਸ ਵਿੱਚ ਖੋਲ੍ਹੋ',
  Directions: 'ਰਾਹ',
  'Add to calendar': 'ਕੈਲੰਡਰ ਵਿੱਚ ਪਾਓ',
  'Watch live': 'ਲਾਈਵ ਵੇਖੋ',
  'We are streaming the ceremony for everyone far away.':
    'ਜੋ ਦੂਰ ਹਨ ਉਨ੍ਹਾਂ ਲਈ ਅਸੀਂ ਰਸਮ ਦਾ ਸਿੱਧਾ ਪ੍ਰਸਾਰਣ ਕਰ ਰਹੇ ਹਾਂ।',
  City: 'ਸ਼ਹਿਰ',
  Date: 'ਤਾਰੀਖ਼',
  Place: 'ਥਾਂ',
  Status: 'ਹਾਲਤ',
  'Blessings from our guests': 'ਮਹਿਮਾਨਾਂ ਦੇ ਆਸ਼ੀਰਵਾਦ',

  // --- closing ---
  'Today we become one. Thank you for being here.':
    'ਅੱਜ ਅਸੀਂ ਇੱਕ ਹੁੰਦੇ ਹਾਂ। ਤੁਹਾਡੇ ਆਉਣ ਲਈ ਧੰਨਵਾਦ।',
  'You make this moment complete.': 'ਤੁਹਾਡੇ ਨਾਲ ਹੀ ਇਹ ਪਲ ਪੂਰਾ ਹੁੰਦਾ ਹੈ।',
  'Thank you for being part of it.': 'ਇਸ ਦਾ ਹਿੱਸਾ ਬਣਨ ਲਈ ਧੰਨਵਾਦ।',
  'Your duaas mean everything to us.': 'ਤੁਹਾਡੀਆਂ ਦੁਆਵਾਂ ਸਾਡੇ ਲਈ ਸਭ ਕੁਝ ਹਨ।',
  'Langar is served after the Anand Karaj.': 'ਅਨੰਦ ਕਾਰਜ ਤੋਂ ਬਾਅਦ ਲੰਗਰ ਹੋਵੇਗਾ।',
  'Breakfast follows the muhurtham. Do stay.': 'ਮੁਹੂਰਤ ਤੋਂ ਬਾਅਦ ਪ੍ਰਸ਼ਾਦਾ ਹੈ। ਜ਼ਰੂਰ ਰੁਕਿਓ।',
  'Bring your appetite and your dancing shoes.': 'ਭੁੱਖ ਤੇ ਨੱਚਣ ਦਾ ਚਾਅ ਨਾਲ ਲਿਆਇਓ।',

  // --- added: strings found by the unwrapped-text scan ---
  and: 'ਅਤੇ',
  Map: 'ਨਕਸ਼ਾ',
  Open: 'ਖੋਲ੍ਹੋ',
  RSVP: 'ਜਵਾਬ ਦਿਓ',
  'RSVP Now': 'ਹੁਣੇ ਜਵਾਬ ਦਿਓ',
  'Kindly respond by': 'ਕਿਰਪਾ ਕਰਕੇ ਇਸ ਤਾਰੀਖ਼ ਤੱਕ ਜਵਾਬ ਦਿਓ',
  'A few things to know': 'ਕੁਝ ਜ਼ਰੂਰੀ ਗੱਲਾਂ',
  'A note from the players': 'ਕਲਾਕਾਰਾਂ ਵੱਲੋਂ',
  'A few moments': 'ਕੁਝ ਪਲ',
  'A love story': 'ਇੱਕ ਪ੍ਰੇਮ ਕਹਾਣੀ',
  'A few of our favourite days': 'ਸਾਡੇ ਕੁਝ ਪਿਆਰੇ ਦਿਨ',
  'Lift the garland': 'ਹਾਰ ਚੁੱਕੋ',
  'Ring the bells': 'ਘੰਟੀਆਂ ਵਜਾਓ',
  'Travel desk —': 'ਸਫ਼ਰ ਸਹਾਇਤਾ —',
  'Five days, six ceremonies. Come to what you can — nobody is counting.': 'ਪੰਜ ਦਿਨ, ਛੇ ਰਸਮਾਂ। ਜਿੰਨੀਆਂ ਵਿੱਚ ਆ ਸਕੋ, ਆਓ — ਕੋਈ ਗਿਣਤੀ ਨਹੀਂ ਰੱਖ ਰਿਹਾ।',
  'Truly, there is no obligation. But people keep asking, so here it is.': 'ਸੱਚੀਂ, ਕੋਈ ਲੋੜ ਨਹੀਂ। ਪਰ ਲੋਕ ਪੁੱਛਦੇ ਰਹਿੰਦੇ ਹਨ, ਇਸ ਲਈ ਇਹ ਰਿਹਾ।',
  'A slow weekend rather than a schedule. Come to what you can.': 'ਪ੍ਰੋਗਰਾਮ ਘੱਟ, ਸਕੂਨ ਵੱਧ। ਜਿੰਨੇ ਵਿੱਚ ਆ ਸਕੋ, ਆਓ।',
  'A few practical things': 'ਕੁਝ ਕੰਮ ਦੀਆਂ ਗੱਲਾਂ',
  'open in Maps': 'ਮੈਪਸ ਵਿੱਚ ਖੋਲ੍ਹੋ',
  'Add it to your calendar so it is not lost in the chat.': 'ਕੈਲੰਡਰ ਵਿੱਚ ਪਾ ਲਓ, ਤਾਂ ਜੋ ਚੈਟ ਵਿੱਚ ਗੁਆਚ ਨਾ ਜਾਵੇ।',
  'The wedding day': 'ਵਿਆਹ ਵਾਲਾ ਦਿਨ',
  'A message for the couple': 'ਜੋੜੀ ਲਈ ਸੁਨੇਹਾ',
  'Reveal the date': 'ਤਾਰੀਖ਼ ਵੇਖੋ',
  'request the pleasure of your company': 'ਤੁਹਾਡੀ ਹਾਜ਼ਰੀ ਦੀ ਬੇਨਤੀ ਹੈ',
  'Pull the rope to light our celebration': 'ਰੱਸੀ ਖਿੱਚੋ ਤੇ ਦੀਵੇ ਜਗਾਓ',
  'Tap the lotus to join us': 'ਕਮਲ ਨੂੰ ਛੂਹੋ ਤੇ ਅੰਦਰ ਆਓ',
  'Pull the tassel to light the diyas': 'ਦੀਵੇ ਜਗਾਉਣ ਲਈ ਝਾਲਰ ਖਿੱਚੋ',
  'Tap the lotus to open the invitation': 'ਸੱਦਾ ਖੋਲ੍ਹਣ ਲਈ ਕਮਲ ਨੂੰ ਛੂਹੋ',
  'Walk the seven rounds': 'ਸੱਤ ਫੇਰੇ ਲਓ',
  'Walk the seven rounds to open the invitation': 'ਸੱਦਾ ਖੋਲ੍ਹਣ ਲਈ ਸੱਤ ਫੇਰੇ ਲਓ',
  'The seven rounds are walked — step inside': 'ਸੱਤ ਫੇਰੇ ਪੂਰੇ ਹੋਏ — ਅੰਦਰ ਆਓ',
  'We are getting married': 'ਅਸੀਂ ਵਿਆਹ ਕਰ ਰਹੇ ਹਾਂ',
  'scroll': 'ਹੇਠਾਂ ਦੇਖੋ',
  'Us': 'ਅਸੀਂ',
  'Our forever begins': 'ਸਾਡਾ ਸਦਾ ਦਾ ਸਾਥ ਸ਼ੁਰੂ ਹੁੰਦਾ ਹੈ',
  'You’re invited!': 'ਤੁਹਾਨੂੰ ਸੱਦਾ ਹੈ!',
  'Moments to Remember': 'ਯਾਦਗਾਰ ਪਲ',
  'Four frames, a thousand feelings': 'ਚਾਰ ਤਸਵੀਰਾਂ, ਹਜ਼ਾਰ ਅਹਿਸਾਸ',
  'The Celebration': 'ਜਸ਼ਨ',
  'We would be delighted to have you with us': 'ਤੁਹਾਡੇ ਆਉਣ ਨਾਲ ਸਾਨੂੰ ਬਹੁਤ ਖੁਸ਼ੀ ਹੋਵੇਗੀ',
  'Save the Date': 'ਤਾਰੀਖ਼ ਯਾਦ ਰੱਖੋ',
  'Tap the seal to open': 'ਖੋਲ੍ਹਣ ਲਈ ਮੋਹਰ ਨੂੰ ਛੂਹੋ',
  'Countdown': 'ਉਲਟੀ ਗਿਣਤੀ',
  'The celebrations have begun': 'ਜਸ਼ਨ ਸ਼ੁਰੂ ਹੋ ਗਏ ਹਨ',
  'Wedding': 'ਵਿਆਹ',
  'Celebrations': 'ਜਸ਼ਨ',
  'A Day of Love & Togetherness': 'ਪਿਆਰ ਅਤੇ ਸਾਥ ਦਾ ਇੱਕ ਦਿਨ',
  'Together we celebrate': 'ਅਸੀਂ ਮਿਲ ਕੇ ਜਸ਼ਨ ਮਨਾਈਏ',
  'Our Story': 'ਸਾਡੀ ਕਹਾਣੀ',
  'Our story continues': 'ਸਾਡੀ ਕਹਾਣੀ ਜਾਰੀ ਹੈ',
  'We would be delighted to celebrate with you.': 'ਤੁਹਾਡੇ ਨਾਲ ਜਸ਼ਨ ਮਨਾ ਕੇ ਸਾਨੂੰ ਬਹੁਤ ਖੁਸ਼ੀ ਹੋਵੇਗੀ।',
  'Send Response': 'ਜਵਾਬ ਭੇਜੋ',
  'We can’t wait to celebrate with you!': 'ਤੁਹਾਡੇ ਨਾਲ ਜਸ਼ਨ ਮਨਾਉਣ ਦੀ ਸਾਨੂੰ ਬੇਸਬਰੀ ਨਾਲ ਉਡੀਕ ਹੈ!',

  // --- guest information, map, calendars, email ---
  'Other calendars': 'ਹੋਰ ਕੈਲੰਡਰ',
  'Venue map': 'ਸਥਾਨ ਦਾ ਨਕਸ਼ਾ',
  'Map of the venue': 'ਸਥਾਨ ਦਾ ਨਕਸ਼ਾ',
  'Open in Google Maps': 'Google Maps ਵਿੱਚ ਖੋਲ੍ਹੋ',
  'Dress code': 'ਪਹਿਰਾਵਾ',
  Women: 'ਔਰਤਾਂ',
  Men: 'ਮਰਦ',
  'Where to stay': 'ਕਿੱਥੇ ਠਹਿਰਨਾ ਹੈ',
  Gifts: 'ਤੋਹਫ਼ੇ',
  'Email (optional)': 'ਈਮੇਲ (ਚੋਣਵੀਂ)',
  'Please enter a valid email address.': 'ਕਿਰਪਾ ਕਰਕੇ ਸਹੀ ਈਮੇਲ ਪਤਾ ਲਿਖੋ।',
  'With gratitude': 'ਧੰਨਵਾਦ ਸਹਿਤ',
  'This celebration has passed': 'ਇਹ ਜਸ਼ਨ ਲੰਘ ਚੁੱਕਾ ਹੈ',
  'Thank you for the blessings. This invitation is now kept private for the family.':
    'ਅਸੀਸਾਂ ਲਈ ਧੰਨਵਾਦ। ਇਹ ਸੱਦਾ ਹੁਣ ਪਰਿਵਾਰ ਲਈ ਨਿੱਜੀ ਰੱਖਿਆ ਗਿਆ ਹੈ।',
  'Visit VideoGiri': 'VideoGiri ਵੇਖੋ',
  'The engagement': 'ਮੰਗਣੀ',
  'The birthday party': 'ਜਨਮਦਿਨ ਦੀ ਪਾਰਟੀ',
  'The anniversary celebration': 'ਵਰ੍ਹੇਗੰਢ ਦਾ ਜਸ਼ਨ',
  'The housewarming': 'ਗ੍ਰਹਿ ਪ੍ਰਵੇਸ਼',
  'The baby shower': 'ਗੋਦ ਭਰਾਈ',
};

const ta: Dict = {
  // --- cover & gate ---
  'You are invited': 'நீங்கள் அன்புடன் அழைக்கப்படுகிறீர்கள்',
  'Save the date': 'தேதியைக் குறித்து வையுங்கள்',
  'Together with their families': 'தங்கள் குடும்பத்தாருடன்',
  'With the blessings of': 'ஆசியுடன்',
  'Break the seal': 'முத்திரையை உடையுங்கள்',
  'Draw the curtains': 'திரையை விலக்குங்கள்',
  'Tap to open': 'திறக்கத் தொடவும்',
  'View Events': 'நிகழ்வுகளைப் பாருங்கள்',
  'Open the invitation': 'அழைப்பிதழைத் திறக்கவும்',

  // --- countdown ---
  'Counting every moment': 'ஒவ்வொரு கணமும் எண்ணுகிறோம்',
  'Until then': 'அதுவரை',
  Days: 'நாட்கள்',
  Hours: 'மணி',
  Minutes: 'நிமிடம்',
  Seconds: 'வினாடி',
  'The hour has come.': 'அந்த நேரம் வந்துவிட்டது.',
  'Today.': 'இன்று.',
  'Today is the day.': 'இன்றுதான் அந்த நாள்.',
  'Today is the day. Come as you are.': 'இன்றுதான் அந்த நாள். இருக்கும் நிலையிலேயே வாருங்கள்.',
  'Today, by His grace.': 'இன்று, இறையருளால்.',
  'Alhamdulillah — today is the day.': 'அல்ஹம்துலில்லாஹ் — இன்றுதான் அந்த நாள்.',
  'Tonight the curtain rises.': 'இன்றிரவு திரை உயரும்.',

  // --- story ---
  'How we met': 'நாங்கள் சந்தித்த விதம்',
  'How it began': 'எப்படித் தொடங்கியது',
  'How it happened': 'இதெல்லாம் எப்படி நடந்தது',
  'The short version': 'சுருக்கமாக',
  'Bits of the last six years': 'கடந்த ஆறு ஆண்டுகளின் துளிகள்',
  'From the archive': 'நினைவுகளின் பக்கங்களிலிருந்து',
  'You are invited to the wedding of': 'திருமணத்திற்கு அன்புடன் அழைக்கிறோம்',
  'Open the envelope': 'உறையைத் திறக்கவும்',
  'Act': 'அங்கம்',
  'Frame': 'சட்டகம்',
  'In their words': 'அவர்களின் சொற்களில்',
  'Along the way': 'இந்தப் பயணத்தில்',
  'Meet the couple': 'மணமக்களை அறிமுகம்',

  // --- ceremonies ---
  'Our ceremonies': 'எங்கள் சடங்குகள்',
  'The ceremonies': 'சடங்குகள்',
  'The celebration': 'விழா',
  'All ceremonies': 'அனைத்து சடங்குகளும்',
  Schedule: 'நிகழ்ச்சி நிரல்',
  'The schedule': 'நிகழ்ச்சி நிரல்',
  'The itinerary': 'நாள் வரிசை',
  'The programme': 'நிகழ்ச்சிப் பட்டியல்',
  'The days': 'நாட்கள்',
  'What happens when': 'எப்போது என்ன நடக்கும்',
  'In four acts': 'நான்கு பகுதிகளில்',
  'Three gatherings': 'மூன்று நிகழ்வுகள்',
  'Four gatherings': 'நான்கு நிகழ்வுகள்',
  'Five days': 'ஐந்து நாட்கள்',
  'Five days of celebration': 'ஐந்து நாள் கொண்டாட்டம்',
  Muhurtham: 'முகூர்த்தம்',
  'This evening&rsquo;s performance': 'இன்று மாலை நிகழ்ச்சி',
  'Unroll any scroll for directions and details.':
    'எந்தச் சுருளையும் விரியுங்கள் — முகவரியும் விவரமும் கிடைக்கும்.',

  // --- gallery ---
  'Our gallery wall': 'எங்கள் புகைப்படங்கள்',
  Photographs: 'புகைப்படங்கள்',
  'The photographs': 'புகைப்படங்கள்',
  Moments: 'கணங்கள்',
  Stills: 'காட்சிகள்',
  'Scroll the strip →': 'பக்கவாட்டில் நகர்த்துங்கள் →',

  // --- essentials ---
  'Guest essentials': 'தேவையான தகவல்கள்',
  'Good to know': 'தெரிந்துகொள்ள வேண்டியவை',
  'Notes for you': 'உங்களுக்குச் சில குறிப்புகள்',
  'House notes': 'வீட்டுக் குறிப்புகள்',
  'For our guests': 'எங்கள் விருந்தினர்களுக்கு',
  'Everything else': 'மற்றவை',
  Details: 'விவரங்கள்',
  'Getting there': 'எப்படி வருவது',
  'If you insist on a gift': 'பரிசு தர விரும்பினால்',

  // --- rsvp ---
  'Kindly respond': 'தயவுசெய்து பதிலளிக்கவும்',
  'Will you attend?': 'நீங்கள் வருகிறீர்களா?',
  'Will you be there?': 'நீங்கள் வந்திருப்பீர்களா?',
  'Will you come?': 'வருவீர்கள் அல்லவா?',
  'Will you join us?': 'எங்களுடன் இணைவீர்களா?',
  'Tell us you are coming': 'வருகிறீர்கள் என்று சொல்லுங்கள்',
  'Let us know': 'எங்களுக்குத் தெரிவியுங்கள்',
  'Let them know': 'அவர்களுக்குத் தெரிவியுங்கள்',
  Respond: 'பதிலளியுங்கள்',
  'Reserve your seat': 'உங்கள் இடத்தை உறுதி செய்யுங்கள்',
  'Full name': 'முழுப் பெயர்',
  'Your name': 'உங்கள் பெயர்',
  'Phone number': 'தொலைபேசி எண்',
  'Number of guests': 'எத்தனை பேர் வருகிறீர்கள்',
  'Which ceremonies will you join?': 'எந்தச் சடங்குகளில் கலந்துகொள்வீர்கள்?',
  'Joyfully accept': 'மகிழ்ச்சியுடன் வருகிறேன்',
  'Regretfully decline': 'வருந்துகிறேன், வர இயலாது',
  'Blessings, wishes, or a song request': 'ஆசிகள், வாழ்த்துகள், அல்லது ஒரு பாடல்',
  'Send our RSVP': 'பதிலை அனுப்புங்கள்',
  'Sending…': 'அனுப்பப்படுகிறது…',

  // --- extras ---
  'Cannot travel?': 'வர இயலவில்லையா?',
  'Weather on the day': 'அன்றைய வானிலை',
  'Get directions': 'வழியைப் பாருங்கள்',
  'Open in Maps': 'மேப்ஸில் திறக்கவும்',
  Directions: 'வழி',
  'Add to calendar': 'நாட்காட்டியில் சேர்க்கவும்',
  'Watch live': 'நேரலையில் பாருங்கள்',
  'We are streaming the ceremony for everyone far away.':
    'தொலைவில் இருப்பவர்களுக்காகச் சடங்கை நேரலையில் ஒளிபரப்புகிறோம்.',
  City: 'நகரம்',
  Date: 'தேதி',
  Place: 'இடம்',
  Status: 'நிலை',
  'Blessings from our guests': 'விருந்தினர்களின் ஆசிகள்',

  // --- closing ---
  'Today we become one. Thank you for being here.':
    'இன்று நாங்கள் ஒன்றாகிறோம். நீங்கள் வந்ததற்கு நன்றி.',
  'You make this moment complete.': 'நீங்கள்தான் இந்தக் கணத்தை நிறைவாக்குகிறீர்கள்.',
  'Thank you for being part of it.': 'இதில் பங்கேற்றதற்கு நன்றி.',
  'Your duaas mean everything to us.': 'உங்கள் துஆக்கள் எங்களுக்கு எல்லாமே.',
  'Langar is served after the Anand Karaj.': 'ஆனந்த் காரஜ் முடிந்ததும் லங்கர் உண்டு.',
  'Breakfast follows the muhurtham. Do stay.': 'முகூர்த்தத்திற்குப் பின் காலை உணவு. தங்கிச் செல்லுங்கள்.',
  'Bring your appetite and your dancing shoes.': 'பசியையும் நடன ஆர்வத்தையும் கூட்டி வாருங்கள்.',

  // --- added: strings found by the unwrapped-text scan ---
  and: 'மற்றும்',
  Map: 'வரைபடம்',
  Open: 'திறக்கவும்',
  RSVP: 'பதிலளிக்கவும்',
  'RSVP Now': 'இப்போதே பதிலளியுங்கள்',
  'Kindly respond by': 'இந்தத் தேதிக்குள் பதிலளிக்கவும்',
  'A few things to know': 'சில முக்கியத் தகவல்கள்',
  'A note from the players': 'கலைஞர்களிடமிருந்து',
  'A few moments': 'சில கணங்கள்',
  'A love story': 'ஒரு காதல் கதை',
  'A few of our favourite days': 'எங்களுக்குப் பிடித்த சில நாட்கள்',
  'Lift the garland': 'மாலையை உயர்த்துங்கள்',
  'Ring the bells': 'மணிகளை ஒலியுங்கள்',
  'Travel desk —': 'பயண உதவி —',
  'Five days, six ceremonies. Come to what you can — nobody is counting.': 'ஐந்து நாட்கள், ஆறு சடங்குகள். முடிந்தவற்றுக்கு வாருங்கள் — யாரும் எண்ணிக்கை பார்க்கவில்லை.',
  'Truly, there is no obligation. But people keep asking, so here it is.': 'உண்மையில் அவசியமில்லை. ஆனால் பலரும் கேட்பதால் இதோ.',
  'A slow weekend rather than a schedule. Come to what you can.': 'அட்டவணை அல்ல, நிதானமான வார இறுதி. முடிந்தவற்றுக்கு வாருங்கள்.',
  'A few practical things': 'சில நடைமுறைத் தகவல்கள்',
  'open in Maps': 'மேப்ஸில் திறக்கவும்',
  'Add it to your calendar so it is not lost in the chat.': 'அரட்டையில் தொலைந்துவிடாமல் நாட்காட்டியில் சேர்த்துக்கொள்ளுங்கள்.',
  'The wedding day': 'திருமண நாள்',
  'A message for the couple': 'மணமக்களுக்கு ஒரு செய்தி',
  'Reveal the date': 'தேதியைப் பாருங்கள்',
  'request the pleasure of your company': 'தங்கள் வருகையை அன்புடன் வேண்டுகிறோம்',
  'Pull the rope to light our celebration': 'கயிற்றை இழுத்து விளக்கேற்றுங்கள்',
  'Tap the lotus to join us': 'தாமரையைத் தொட்டு உள்ளே வாருங்கள்',
  'Pull the tassel to light the diyas': 'விளக்கேற்ற குஞ்சத்தை இழுக்கவும்',
  'Tap the lotus to open the invitation': 'அழைப்பிதழைத் திறக்க தாமரையைத் தொடவும்',
  'Walk the seven rounds': 'ஏழு சுற்றுகளை நடவுங்கள்',
  'Walk the seven rounds to open the invitation': 'அழைப்பிதழைத் திறக்க ஏழு சுற்றுகளை நடவுங்கள்',
  'The seven rounds are walked — step inside': 'ஏழு சுற்றுகளும் முடிந்தன — உள்ளே வாருங்கள்',
  'We are getting married': 'நாங்கள் திருமணம் செய்துகொள்கிறோம்',
  'scroll': 'கீழே பாருங்கள்',
  'Us': 'நாங்கள்',
  'Our forever begins': 'எங்கள் என்றென்றும் தொடங்குகிறது',
  'You’re invited!': 'உங்களை அன்புடன் அழைக்கிறோம்!',
  'Moments to Remember': 'நினைவில் நிற்கும் தருணங்கள்',
  'Four frames, a thousand feelings': 'நான்கு படங்கள், ஆயிரம் உணர்வுகள்',
  'The Celebration': 'கொண்டாட்டம்',
  'We would be delighted to have you with us': 'நீங்கள் வருவது எங்களுக்குப் பெரும் மகிழ்ச்சி',
  'Save the Date': 'தேதியை நினைவில் கொள்ளுங்கள்',
  'Tap the seal to open': 'திறக்க முத்திரையைத் தொடுங்கள்',
  'Countdown': 'கவுண்ட்டவுன்',
  'The celebrations have begun': 'கொண்டாட்டங்கள் தொடங்கிவிட்டன',
  'Wedding': 'திருமணம்',
  'Celebrations': 'கொண்டாட்டங்கள்',
  'A Day of Love & Togetherness': 'அன்பும் ஒற்றுமையும் நிறைந்த ஒரு நாள்',
  'Together we celebrate': 'ஒன்றாகக் கொண்டாடுவோம்',
  'Our Story': 'எங்கள் கதை',
  'Our story continues': 'எங்கள் கதை தொடர்கிறது',
  'We would be delighted to celebrate with you.': 'உங்களுடன் கொண்டாடுவதில் நாங்கள் மகிழ்ச்சியடைவோம்.',
  'Send Response': 'பதிலை அனுப்பவும்',
  'We can’t wait to celebrate with you!': 'உங்களுடன் கொண்டாட ஆவலுடன் காத்திருக்கிறோம்!',

  // --- guest information, map, calendars, email ---
  'Other calendars': 'மற்ற நாட்காட்டிகள்',
  'Venue map': 'இட வரைபடம்',
  'Map of the venue': 'நிகழ்விட வரைபடம்',
  'Open in Google Maps': 'Google Maps-இல் திறக்கவும்',
  'Dress code': 'உடை நெறி',
  Women: 'பெண்கள்',
  Men: 'ஆண்கள்',
  'Where to stay': 'தங்குமிடம்',
  Gifts: 'பரிசுகள்',
  'Email (optional)': 'மின்னஞ்சல் (விருப்பத்தேர்வு)',
  'Please enter a valid email address.': 'சரியான மின்னஞ்சல் முகவரியை உள்ளிடவும்.',
  'With gratitude': 'நன்றியுடன்',
  'This celebration has passed': 'இந்தக் கொண்டாட்டம் நிறைவடைந்தது',
  'Thank you for the blessings. This invitation is now kept private for the family.':
    'உங்கள் ஆசீர்வாதங்களுக்கு நன்றி. இந்த அழைப்பிதழ் இப்போது குடும்பத்திற்காகத் தனிப்பட்டதாக வைக்கப்பட்டுள்ளது.',
  'Visit VideoGiri': 'VideoGiri-ஐப் பார்வையிடவும்',
  'The engagement': 'நிச்சயதார்த்தம்',
  'The birthday party': 'பிறந்தநாள் விழா',
  'The anniversary celebration': 'திருமண ஆண்டு விழா',
  'The housewarming': 'புதுமனை புகுவிழா',
  'The baby shower': 'வளைகாப்பு',
};

const DICTS: Record<Exclude<Lang, 'en'>, Dict> = { hi, pa, ta };

export type Translate = (s: string) => string;

/**
 * Returns a lookup for one language. Anything missing falls back to the
 * English source string, so a partial translation degrades to mixed copy
 * rather than to blank space or a visible key.
 */
export function translator(lang: Lang): Translate {
  if (lang === 'en') return (s) => s;
  const dict = DICTS[lang];
  return (s) => dict[s] ?? s;
}

/** How complete each language is — surfaced in the dashboard, honestly. */
export function coverage(lang: Lang): number {
  if (lang === 'en') return 1;
  const keys = new Set([...Object.keys(hi), ...Object.keys(pa), ...Object.keys(ta)]);
  const dict = DICTS[lang];
  let have = 0;
  for (const k of keys) if (dict[k]) have++;
  return have / keys.size;
}
