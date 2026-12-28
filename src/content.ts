// All the text that changes over time lives here.
import aceprepLogin from './assets/logins/aceprep.png'
import snapsiLogin from './assets/logins/snapsi.png'
import spacehubLogin from './assets/logins/spacehub.png'
import sproutIntelLogin from './assets/logins/sprout-intel.png'
import aceprep from './assets/logos/aceprep.png'
import snapsi from './assets/logos/snapsi.png'
import spacehub from './assets/logos/spacehub.png'
import sproutIntel from './assets/logos/sprout-intel.png'

export const links = {
  email: 'rehans4201@gmail.com',
  linkedin: 'https://linkedin.com/in/rehannsarwar',
  github: 'https://github.com/rehannsarwar1',
  play: 'https://play.google.com/store/apps/details?id=com.primeledge.app1',
  cv: './Rehan_Sarwar_Flutter_Developer_CV.pdf',
}

export const apps: { name: string; logo: string; login: string; what: string; status?: string; text: string; tech: string }[] = [
  {
    name: 'AcePrep',
    logo: aceprep,
    login: aceprepLogin,
    what: 'Exam preparation and quizzes',
    status: 'In TestFlight testing on iOS',
    text: 'I built the full architecture and all 18 screens: sign-in, timed quizzes, worked solutions, attempt history, questions sent in as photos, and an in-app subscription. The client’s own team then took it into a funded second phase.',
    tech: 'Flutter, Provider, REST APIs, in-app subscriptions',
  },
  {
    name: 'Sprout Intel',
    logo: sproutIntel,
    login: sproutIntelLogin,
    what: 'One app, many companies',
    text: 'The sign-in form is built while the app runs, from a schema each company’s API sends. The session then carries over into an embedded web view, so people stay signed in.',
    tech: 'Flutter, InAppWebView, REST APIs',
  },
  {
    name: 'Snapsi',
    logo: snapsi,
    login: snapsiLogin,
    what: 'Stock and sales for online sellers',
    status: 'My own product, in development',
    text: 'Take a photo of the item you sold and the app finds it in your stock, then records the sale and your profit. The photo matching runs on the phone itself, with no internet needed.',
    tech: 'Flutter, Firebase, TensorFlow Lite',
  },
  {
    name: 'SpaceHub',
    logo: spacehub,
    login: spacehubLogin,
    what: 'Café orders and room booking',
    text: 'Customers of a Faisalabad co-working space browse the menu, order from the café, reserve meeting rooms and see their history.',
    tech: 'Flutter, Provider, REST APIs',
  },
]

export const jobs = [
  {
    when: 'Feb 2023 to now',
    role: 'Mobile Application Developer',
    where: 'Ingenious Zone, remote contract',
    text: 'Build Flutter apps for clients, including AcePrep and SpaceHub. Add GPT and LangChain features such as chat assistants and agents that call tools.',
  },
  {
    when: '2025 to Nov 2026',
    role: 'Mobile Application Developer',
    where: 'H3 Solutions, remote contract',
    text: 'Sole mobile engineer on PrimeLedge, from requirements to store release and support, until the client moved development in-house. Also built Sprout Intel.',
  },
  {
    when: 'Oct 2023 to now',
    role: 'Lecturer in Computer Science',
    where: 'National Textile University, Faisalabad',
    text: 'Teach mobile app development with Flutter, DevOps, machine learning and agentic AI. Organised 80+ students to test real client apps.',
  },
  {
    when: 'Aug 2020 to Aug 2023',
    role: 'Machine Learning Engineer',
    where: 'Ingenious Zone',
    text: 'Built and deployed Python models for client projects, plus Urdu language and text-recognition pipelines.',
  },
]

export const skills = [
  ['Mobile', 'Flutter, Dart, Provider, Hive, SQLite, maps and location, camera, push notifications, PDF reports'],
  ['Backend', 'REST API contracts, Firebase Auth, Firestore, Cloud Messaging, Postman'],
  ['AI features', 'GPT APIs, LangChain, tool-calling agents, TensorFlow'],
  ['Shipping', 'Google Play Console, TestFlight, GitHub Actions, SonarQube, Docker'],
]
