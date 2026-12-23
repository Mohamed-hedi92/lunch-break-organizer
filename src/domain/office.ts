import type {
  Allergen,
  Diet,
  Meeting,
  Person,
  Place,
  Role,
  Weekday,
} from "./types.ts"
import { freeWindows } from "./match.ts"

const WEEK: Weekday[] = [1, 2, 3, 4, 5]

export const places: Place[] = [
  {
    id: "kantine",
    name: "Kantine Nord",
    kind: "canteen",
    area: "Building A, ground floor",
    startMin: 11 * 60 + 30,
    endMin: 14 * 60,
    capacity: 80,
    priceEur: 8,
    unsafeFor: [],
    serves: "anything",
  },
  {
    id: "salatbar",
    name: "Salatbar Mitte",
    kind: "restaurant",
    area: "3 min walk",
    startMin: 11 * 60 + 15,
    endMin: 15 * 60,
    capacity: 16,
    priceEur: 12,
    unsafeFor: [],
    serves: "vegetarian",
  },
  {
    id: "thai",
    name: "Thai Six",
    kind: "restaurant",
    area: "6 min walk",
    startMin: 12 * 60,
    endMin: 14 * 60 + 30,
    capacity: 6,
    priceEur: 16,
    unsafeFor: ["nuts"],
    serves: "anything",
  },
  {
    id: "fisch",
    name: "Fischkutter",
    kind: "restaurant",
    area: "8 min walk",
    startMin: 12 * 60,
    endMin: 14 * 60 + 30,
    capacity: 6,
    priceEur: 22,
    unsafeFor: ["shellfish"],
    serves: "anything",
  },
  {
    id: "bakery",
    name: "Bäckerei Holt",
    kind: "takeaway",
    area: "Lobby",
    startMin: 11 * 60,
    endMin: 15 * 60 + 30,
    capacity: 10,
    priceEur: 9,
    unsafeFor: ["gluten"],
    serves: "vegetarian",
  },
  {
    id: "doener",
    name: "Dönerpunkt",
    kind: "takeaway",
    area: "4 min walk",
    startMin: 11 * 60,
    endMin: 16 * 60,
    capacity: 12,
    priceEur: 8,
    unsafeFor: ["gluten"],
    serves: "anything",
  },
  {
    id: "luigi",
    name: "Casa Luigi",
    kind: "restaurant",
    area: "7 min walk",
    startMin: 12 * 60,
    endMin: 15 * 60,
    capacity: 6,
    priceEur: 18,
    unsafeFor: ["lactose"],
    serves: "anything",
  },
  {
    id: "green",
    name: "Green Window",
    kind: "takeaway",
    area: "5 min walk",
    startMin: 11 * 60 + 30,
    endMin: 14 * 60 + 30,
    capacity: 8,
    priceEur: 14,
    unsafeFor: ["nuts", "soy"],
    serves: "vegan",
  },
]

function person(
  fields: Pick<Person, "id" | "name" | "team" | "role"> & Partial<Person>,
): Person {
  return {
    workDays: WEEK,
    startMin: 9 * 60,
    endMin: 17 * 60 + 30,
    remoteDays: [],
    meetings: [],
    breakMin: 45,
    diet: "omnivore",
    allergies: [],
    budgetEur: 16,
    ...fields,
  }
}

const anchors: Person[] = [
  person({
    id: "lena",
    name: "Lena Berg",
    team: "Engineering",
    role: "full-time",
    breakMin: 60,
    budgetEur: 18,
  }),
  person({
    id: "sven",
    name: "Sven Adler",
    team: "Product",
    role: "full-time",
    remoteDays: [3, 5],
    budgetEur: 16,
  }),
  person({
    id: "aylin",
    name: "Aylin Demir",
    team: "People",
    role: "part-time",
    workDays: [2, 4],
    endMin: 17 * 60,
    diet: "vegetarian",
    budgetEur: 14,
  }),
  person({
    id: "nora",
    name: "Nora Vogt",
    team: "Design",
    role: "full-time",
    breakMin: 60,
    allergies: ["nuts"],
    budgetEur: 20,
  }),
  person({
    id: "tim",
    name: "Tim Krüger",
    team: "Engineering",
    role: "full-time",
    meetings: [{ weekday: 3, startMin: 11 * 60 + 15, endMin: 14 * 60 + 15, title: "Workshop" }],
    budgetEur: 18,
  }),
  person({
    id: "pia",
    name: "Pia Hoffmann",
    team: "Finance",
    role: "full-time",
    diet: "vegetarian",
    budgetEur: 6,
  }),
  person({
    id: "jonas",
    name: "Jonas Meier",
    team: "Support",
    role: "part-time",
    startMin: 8 * 60,
    endMin: 13 * 60,
    breakMin: 30,
    budgetEur: 12,
  }),
  person({
    id: "emil",
    name: "Emil Nowak",
    team: "Operations",
    role: "working-student",
    workDays: [1, 3],
    startMin: 10 * 60,
    endMin: 15 * 60,
    diet: "vegan",
    allergies: ["gluten"],
    budgetEur: 10,
  }),
  person({
    id: "mara",
    name: "Mara Klein",
    team: "Design",
    role: "full-time",
    remoteDays: [1],
    meetings: [{ weekday: 3, startMin: 13 * 60, endMin: 13 * 60 + 30, title: "1:1" }],
    breakMin: 60,
    diet: "vegetarian",
    allergies: ["lactose"],
    budgetEur: 16,
  }),
  person({
    id: "farid",
    name: "Farid Osman",
    team: "Sales",
    role: "full-time",
    remoteDays: [1],
    meetings: [{ weekday: 3, startMin: 12 * 60, endMin: 12 * 60 + 45, title: "Customer call" }],
    allergies: ["shellfish"],
    budgetEur: 24,
  }),
  person({
    id: "lea",
    name: "Lea Sommer",
    team: "Product",
    role: "full-time",
    breakMin: 60,
    diet: "vegan",
    budgetEur: 14,
  }),
  person({
    id: "chris",
    name: "Chris Baum",
    team: "Support",
    role: "working-student",
    workDays: [2, 4],
    endMin: 14 * 60,
    breakMin: 30,
    budgetEur: 11,
  }),
]

const FIRST_NAMES = [
  "Anna", "Ben", "Clara", "David", "Elena", "Felix", "Greta", "Hans",
  "Ida", "Jan", "Klara", "Lars", "Mia", "Nils", "Olga", "Paul",
  "Rosa", "Samir", "Thea", "Uwe", "Vera", "Werner", "Yara", "Zoe",
  "Amir", "Bela", "Cem", "Daria", "Esra", "Finn", "Hanna", "Ivo",
  "Jasmin", "Kai", "Lina", "Mats", "Nina", "Omar", "Pia", "Ravi",
]

const LAST_NAMES = [
  "Ackermann", "Bauer", "Chen", "Dietrich", "Engel", "Fischer", "Graf", "Hahn",
  "Ibrahim", "Jung", "Keller", "Lang", "Maier", "Neumann", "Ott", "Peters",
  "Richter", "Schulz", "Vogel", "Wagner", "Yilmaz", "Zimmermann", "Albrecht", "Beck",
  "Costa", "Dreher", "Ebert", "Frank", "Grün", "Hoff", "Iversen", "Khan",
  "Lorenz", "Mahler", "Novak", "Papadopoulos", "Quinn", "Reuter", "Sato", "Tran",
]

const TEAMS = [
  "Engineering",
  "Design",
  "Product",
  "People",
  "Finance",
  "Sales",
  "Support",
  "Operations",
] as const

const ALLERGENS: Allergen[] = ["nuts", "gluten", "lactose", "shellfish", "soy"]

const SAFE_MEETINGS: Array<Pick<Meeting, "startMin" | "endMin" | "title">> = [
  { startMin: 12 * 60, endMin: 13 * 60, title: "Team sync" },
  { startMin: 11 * 60, endMin: 12 * 60, title: "Planning" },
  { startMin: 13 * 60, endMin: 14 * 60, title: "Interview" },
  { startMin: 11 * 60 + 30, endMin: 12 * 60 + 30, title: "Client call" },
]

function mulberry32(seed: number): () => number {
  let state = seed
  return () => {
    state |= 0
    state = (state + 0x6d2b79f5) | 0
    let next = Math.imul(state ^ (state >>> 15), 1 | state)
    next = (next + Math.imul(next ^ (next >>> 7), 61 | next)) ^ next
    return ((next ^ (next >>> 14)) >>> 0) / 4294967296
  }
}

function generatedPeople(taken: ReadonlySet<string>): Person[] {
  const rand = mulberry32(20261216)
  const pool: string[] = []
  for (const first of FIRST_NAMES) {
    for (const last of LAST_NAMES) {
      const name = `${first} ${last}`
      if (!taken.has(name)) {
        pool.push(name)
      }
    }
  }
  for (let index = pool.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(rand() * (index + 1))
    const current = pool[index]
    pool[index] = pool[swap] ?? current
    pool[swap] = current
  }
  const names = pool.slice(0, 88)

  return names.map((name, index) => {
    const roleRoll = rand()
    const role: Role =
      roleRoll < 0.68 ? "full-time" : roleRoll < 0.88 ? "part-time" : "working-student"
    let workDays: Weekday[] = WEEK
    let startMin = 9 * 60
    let endMin = 17 * 60 + 30
    let breakMin = rand() < 0.5 ? 45 : 60

    if (role === "part-time") {
      const pattern = rand()
      if (pattern < 0.45) {
        startMin = 8 * 60
        endMin = 13 * 60
        breakMin = 30
      } else if (pattern < 0.75) {
        workDays = [2, 4]
        endMin = 17 * 60
        breakMin = 45
      } else {
        workDays = [1, 3, 5]
        endMin = 15 * 60
        breakMin = 45
      }
    } else if (role === "working-student") {
      breakMin = rand() < 0.5 ? 30 : 45
      if (rand() < 0.5) {
        workDays = [1, 3]
        startMin = 10 * 60
        endMin = 15 * 60
      } else {
        workDays = [2, 4]
        endMin = 14 * 60
      }
    }

    const remoteDays: Weekday[] = []
    if (rand() < 0.2) {
      const day = workDays[Math.floor(rand() * workDays.length)]
      if (day !== undefined) {
        remoteDays.push(day)
      }
    }

    const meetings: Meeting[] = []
    if (role === "full-time" && rand() < 0.35) {
      const officeDays = workDays.filter((day) => !remoteDays.includes(day))
      const day = officeDays[Math.floor(rand() * officeDays.length)]
      const template = SAFE_MEETINGS[Math.floor(rand() * SAFE_MEETINGS.length)]
      if (day !== undefined && template !== undefined) {
        const draft: Person = {
          id: "draft",
          name,
          team: TEAMS[index % TEAMS.length] ?? "Engineering",
          role,
          workDays,
          startMin,
          endMin,
          remoteDays,
          meetings: [{ weekday: day, ...template }],
          breakMin,
          diet: "omnivore",
          allergies: [],
          budgetEur: 16,
        }
        if (freeWindows(draft, day).length > 0) {
          meetings.push({ weekday: day, ...template })
        }
      }
    }

    const dietRoll = rand()
    const diet: Diet =
      dietRoll < 0.58 ? "omnivore" : dietRoll < 0.82 ? "vegetarian" : "vegan"
    const allergies: Allergen[] = []
    if (rand() < 0.22) {
      const allergen = ALLERGENS[Math.floor(rand() * ALLERGENS.length)]
      if (allergen !== undefined) {
        allergies.push(allergen)
      }
    }

    let budgetEur = 14 + Math.floor(rand() * 11)
    if (role === "part-time") {
      budgetEur = 11 + Math.floor(rand() * 8)
    } else if (role === "working-student") {
      budgetEur = 9 + Math.floor(rand() * 4)
    }

    return {
      id: `e-${String(index + 1).padStart(3, "0")}`,
      name,
      team: TEAMS[index % TEAMS.length] ?? "Engineering",
      role,
      workDays,
      startMin,
      endMin,
      remoteDays,
      meetings,
      breakMin,
      diet,
      allergies,
      budgetEur,
    }
  })
}

const takenNames = new Set(anchors.map((anchor) => anchor.name))

export const people: Person[] = [...anchors, ...generatedPeople(takenNames)]

export const demoCases: Array<{ id: string; label: string }> = [
  { id: "lena", label: "Matches" },
  { id: "sven", label: "Remote" },
  { id: "aylin", label: "Tue & Thu" },
  { id: "nora", label: "Nuts" },
  { id: "tim", label: "Meeting" },
  { id: "pia", label: "€6 budget" },
  { id: "jonas", label: "Mornings" },
  { id: "emil", label: "Gluten" },
]
