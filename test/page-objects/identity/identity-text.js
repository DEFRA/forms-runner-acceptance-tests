/**
 * The text the identity page objects find elements by, in each language.
 * Taken from forms-identity-ui (src/server/i18n/translations). Apostrophes
 * are the curly ones the service uses.
 */
export const IDENTITY_TEXT = {
  en: {
    continueButton: 'Continue',
    securityCodeLabel: 'Enter the 6 digit security code',
    switchLanguageLink: 'Cymraeg',
    codeSentBanner: 'We’ve sent you a new security code.',
    problemsWithCode: 'Problems with the security code?',
    codeNotCorrectError:
      'The code you entered is not correct or has expired – enter it again or request a new code',
    signInEmail: {
      heading: 'Enter your email address',
      emailLabel: 'Enter your email address',
      cantAccessEmailLink: 'I can’t access my email'
    },
    checkYourEmail: {
      heading: 'Check your email',
      sentTo: 'We have sent an email to:'
    },
    mobileNumber: {
      heading: 'Enter your mobile phone number',
      phoneLabel: 'Mobile phone number'
    },
    cantAccessEmail: {
      heading: 'Enter the details you used to sign in',
      emailLabel: 'Email address',
      phoneLabel: 'Mobile phone number'
    },
    checkYourPhone: {
      heading: 'Check your phone',
      phoneEnding: 'mobile phone number ending with',
      sendCodeAgainLink: 'send the security code again'
    },
    getSecurityCode: {
      heading: 'Get security code',
      button: 'Get security code'
    },
    newEmail: {
      heading: 'Enter your new email address',
      emailLabel: 'New email address'
    },
    checkNewEmail: {
      sendCodeAgainButton: 'send the security code again'
    },
    codeExpired: {
      heading: 'Your security code has expired',
      button: 'Send a new security code'
    },
    emailChanged: {
      heading: 'Your email address has been changed',
      button: 'Return to form'
    }
  },
  cy: {
    continueButton: 'Parhau',
    securityCodeLabel: 'Rhowch y cod diogelwch 6 digid',
    switchLanguageLink: 'English',
    codeSentBanner: 'Rydym wedi anfon cod diogelwch newydd atoch.',
    problemsWithCode: "Problemau gyda'r cod diogelwch?",
    codeNotCorrectError:
      "Nid yw'r cod a roesoch yn gywir neu mae wedi dod i ben – rhowch gynnig arall arni neu gofynnwch am god newydd",
    signInEmail: {
      heading: 'Rhowch eich cyfeiriad e-bost',
      emailLabel: 'Rhowch eich cyfeiriad e-bost',
      cantAccessEmailLink: 'Ni allaf gael mynediad at fy e-bost'
    },
    checkYourEmail: {
      heading: 'Gwiriwch eich e-bost',
      sentTo: 'Rydym wedi anfon e-bost at:'
    },
    mobileNumber: {
      heading: 'Rhowch eich rhif ffôn symudol',
      phoneLabel: 'Rhif ffôn symudol'
    },
    cantAccessEmail: {
      heading: 'Rhowch y manylion a ddefnyddioch i fewngofnodi',
      emailLabel: 'Cyfeiriad e-bost',
      phoneLabel: 'Rhif ffôn symudol'
    },
    checkYourPhone: {
      heading: 'Gwiriwch eich ffôn',
      phoneEnding: "rhif ffôn symudol sy'n gorffen â",
      sendCodeAgainLink: 'anfon y cod diogelwch eto'
    },
    getSecurityCode: {
      heading: 'Cael cod diogelwch',
      button: 'Cael cod diogelwch'
    },
    newEmail: {
      heading: 'Rhowch eich cyfeiriad e-bost newydd',
      emailLabel: 'Cyfeiriad e-bost newydd'
    },
    checkNewEmail: {
      sendCodeAgainButton: 'anfon y cod diogelwch eto'
    },
    codeExpired: {
      heading: 'Mae eich cod diogelwch wedi dod i ben',
      button: 'Anfon cod diogelwch newydd'
    },
    emailChanged: {
      heading: 'Mae eich cyfeiriad e-bost wedi’i newid',
      button: 'Dychwelyd i’r ffurflen'
    }
  }
}

/**
 * The languages forms-identity-ui shows its pages in. The sign-in email page
 * has a link to switch between them.
 * @typedef {'en' | 'cy'} Language
 */
