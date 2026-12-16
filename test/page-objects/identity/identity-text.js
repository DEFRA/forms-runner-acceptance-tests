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
    errorSummaryTitle: 'There is a problem',
    errors: {
      emailRequired: 'Enter an email address',
      emailFormat:
        'Enter an email address in the correct format, like name@example.com',
      phoneRequired: 'Enter your mobile phone number',
      phoneFormat: 'Enter a mobile phone number in the correct format',
      codeRequired: 'Enter the 6 digit security code',
      codeFormat: 'Enter the security code using only 6 digits',
      newEmailRequired: 'Enter your new email address',
      sameAsCurrentEmail:
        'Enter a different email address. This is the same as your current email address.',
      emailAlreadyTaken:
        'Enter a different email address. This email address is already used for another sign-in.'
    },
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
      button: 'Send a new security code',
      sentToEmail: 'The security code was sent to:',
      sentToPhone:
        'If your details matched, we sent the security code to your mobile phone number ending with'
    },
    noMatch: {
      heading: 'We could not find a sign-in for these details',
      tryAgainLink: 'Enter a different email address or mobile phone number',
      createSignInButton: 'Create a new sign-in'
    },
    lockedOut: {
      heading: 'Too many security codes requested',
      body: 'You have requested too many security codes.',
      tryAgainIn: 'Try again in'
    },
    timedOut: {
      heading: 'For your security, we ended your sign in'
    },
    signOut: {
      heading: 'Are you sure you want to sign out?',
      button: 'Sign out'
    },
    account: {
      heading: 'Security settings',
      changeEmailLink: 'Change email address',
      changePhoneLink: 'Change mobile phone number',
      deleteLink: 'Delete your sign-in',
      getCodeHeading: 'Get security code',
      getCodeButton: 'Get security code',
      checkPhoneHeading: 'Check your phone',
      checkEmailHeading: 'Check your email',
      newEmailHeading: 'Enter your new email address',
      newPhoneHeading: 'Enter your new mobile phone number',
      confirmAndChangeButton: 'Confirm and change',
      changeButton: 'Change',
      deleteSignInButton: 'Delete sign-in',
      emailChangedBanner: 'Your email address has been changed',
      phoneChangedBanner: 'Your mobile phone number has been changed',
      deletedHeading: 'Your sign-in has been deleted'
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
    errorSummaryTitle: 'Mae problem wedi codi',
    errors: {
      emailRequired: 'Rhowch gyfeiriad e-bost',
      emailFormat:
        'Rhowch gyfeiriad e-bost yn y fformat cywir, fel enw@example.com',
      phoneRequired: 'Rhowch eich rhif ffôn symudol',
      phoneFormat: 'Rhowch rif ffôn symudol yn y fformat cywir',
      codeRequired: 'Rhowch y cod diogelwch 6 digid',
      codeFormat: 'Rhowch y cod diogelwch gan ddefnyddio 6 digid yn unig',
      newEmailRequired: 'Rhowch eich cyfeiriad e-bost newydd',
      sameAsCurrentEmail:
        "Rhowch gyfeiriad e-bost gwahanol. Mae hwn yr un fath â'ch cyfeiriad e-bost presennol.",
      emailAlreadyTaken:
        "Rhowch gyfeiriad e-bost gwahanol. Mae'r cyfeiriad e-bost hwn eisoes yn cael ei ddefnyddio ar gyfer mewngofnodi arall."
    },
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
      button: 'Anfon cod diogelwch newydd',
      sentToEmail: 'Anfonwyd y cod diogelwch at:',
      sentToPhone:
        "Os oedd eich manylion yn cyfateb, anfonwyd y cod diogelwch i'ch rhif ffôn symudol sy'n gorffen â"
    },
    noMatch: {
      heading:
        'Nid oeddem yn gallu dod o hyd i fewngofnod ar gyfer y manylion hyn',
      tryAgainLink: 'Rhowch gyfeiriad e-bost neu rif ffôn symudol gwahanol',
      createSignInButton: 'Creu mewngofnod newydd'
    },
    lockedOut: {
      heading: 'Gofynnwyd am ormod o godau diogelwch',
      body: 'Rydych wedi gofyn am ormod o godau diogelwch.',
      tryAgainIn: 'Rhowch gynnig arall arni ymhen'
    },
    timedOut: {
      heading: 'Er eich diogelwch, daeth eich sesiwn fewngofnodi i ben'
    },
    signOut: {
      heading: 'Ydych chi’n siŵr eich bod eisiau allgofnodi?',
      button: 'Allgofnodi'
    },
    account: {
      heading: 'Gosodiadau diogelwch',
      changeEmailLink: 'Newid cyfeiriad e-bost',
      changePhoneLink: 'Newid rhif ffôn symudol',
      deleteLink: 'Dileu eich manylion mewngofnodi',
      getCodeHeading: 'Cael cod diogelwch',
      getCodeButton: 'Cael cod diogelwch',
      checkPhoneHeading: 'Gwiriwch eich ffôn',
      checkEmailHeading: 'Gwiriwch eich e-bost',
      newEmailHeading: 'Rhowch eich cyfeiriad e-bost newydd',
      newPhoneHeading: 'Rhowch eich rhif ffôn symudol newydd',
      confirmAndChangeButton: 'Cadarnhau a newid',
      changeButton: 'Newid',
      deleteSignInButton: 'Dileu mewngofnodi',
      emailChangedBanner: "Mae eich cyfeiriad e-bost wedi'i newid",
      phoneChangedBanner: "Mae eich rhif ffôn symudol wedi'i newid",
      deletedHeading: "Mae eich manylion mewngofnodi wedi'u dileu"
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
