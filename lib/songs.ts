import type { Song, Language, Mood } from './store'

// Sample songs database with variety across languages and moods
export const songsDatabase: Song[] = [
  // Tamil Songs
  { id: 't1', title: 'Vaathi Coming', artist: 'Anirudh Ravichander', language: 'tamil', mood: 'energetic', thumbnailUrl: 'https://picsum.photos/seed/t1/300/300', audioUrl: '', duration: 234 },
  { id: 't2', title: 'Aalaporan Tamizhan', artist: 'A.R. Rahman', language: 'tamil', mood: 'energetic', thumbnailUrl: 'https://picsum.photos/seed/t2/300/300', audioUrl: '', duration: 267 },
  { id: 't3', title: 'Kaadhal Rojave', artist: 'A.R. Rahman', language: 'tamil', mood: 'sad', thumbnailUrl: 'https://picsum.photos/seed/t3/300/300', audioUrl: '', duration: 312 },
  { id: 't4', title: 'Enna Solla Pogirai', artist: 'A.R. Rahman', language: 'tamil', mood: 'sad', thumbnailUrl: 'https://picsum.photos/seed/t4/300/300', audioUrl: '', duration: 289 },
  { id: 't5', title: 'Nenjukkul Peidhidum', artist: 'Harris Jayaraj', language: 'tamil', mood: 'relax', thumbnailUrl: 'https://picsum.photos/seed/t5/300/300', audioUrl: '', duration: 298 },
  { id: 't6', title: 'Vaseegara', artist: 'Bombay Jayashri', language: 'tamil', mood: 'relax', thumbnailUrl: 'https://picsum.photos/seed/t6/300/300', audioUrl: '', duration: 276 },
  { id: 't7', title: 'Why This Kolaveri Di', artist: 'Dhanush', language: 'tamil', mood: 'happy', thumbnailUrl: 'https://picsum.photos/seed/t7/300/300', audioUrl: '', duration: 245 },
  { id: 't8', title: 'Rowdy Baby', artist: 'Dhanush & Dhee', language: 'tamil', mood: 'happy', thumbnailUrl: 'https://picsum.photos/seed/t8/300/300', audioUrl: '', duration: 287 },
  { id: 't9', title: 'Pudhu Vellai Mazhai', artist: 'A.R. Rahman', language: 'tamil', mood: 'mixed', thumbnailUrl: 'https://picsum.photos/seed/t9/300/300', audioUrl: '', duration: 321 },
  { id: 't10', title: 'Kannamma', artist: 'Santhosh Narayanan', language: 'tamil', mood: 'mixed', thumbnailUrl: 'https://picsum.photos/seed/t10/300/300', audioUrl: '', duration: 256 },

  // Malayalam Songs
  { id: 'm1', title: 'Entammede Jimikki Kammal', artist: 'Vineeth Sreenivasan', language: 'malayalam', mood: 'energetic', thumbnailUrl: 'https://picsum.photos/seed/m1/300/300', audioUrl: '', duration: 234 },
  { id: 'm2', title: 'Appangal Embadum', artist: 'Vineeth Sreenivasan', language: 'malayalam', mood: 'energetic', thumbnailUrl: 'https://picsum.photos/seed/m2/300/300', audioUrl: '', duration: 278 },
  { id: 'm3', title: 'Aaromale', artist: 'Alphons Joseph', language: 'malayalam', mood: 'sad', thumbnailUrl: 'https://picsum.photos/seed/m3/300/300', audioUrl: '', duration: 298 },
  { id: 'm4', title: 'Mazhaye Mazhaye', artist: 'K.J. Yesudas', language: 'malayalam', mood: 'sad', thumbnailUrl: 'https://picsum.photos/seed/m4/300/300', audioUrl: '', duration: 312 },
  { id: 'm5', title: 'Malare', artist: 'Vijay Yesudas', language: 'malayalam', mood: 'relax', thumbnailUrl: 'https://picsum.photos/seed/m5/300/300', audioUrl: '', duration: 267 },
  { id: 'm6', title: 'Kaathirundhen', artist: 'Haricharan', language: 'malayalam', mood: 'relax', thumbnailUrl: 'https://picsum.photos/seed/m6/300/300', audioUrl: '', duration: 289 },
  { id: 'm7', title: 'Kaalapani Theme', artist: 'Ilayaraja', language: 'malayalam', mood: 'happy', thumbnailUrl: 'https://picsum.photos/seed/m7/300/300', audioUrl: '', duration: 245 },
  { id: 'm8', title: 'Chundari Vave', artist: 'K.S. Chithra', language: 'malayalam', mood: 'happy', thumbnailUrl: 'https://picsum.photos/seed/m8/300/300', audioUrl: '', duration: 256 },
  { id: 'm9', title: 'Minungum Minnaminuge', artist: 'Various', language: 'malayalam', mood: 'mixed', thumbnailUrl: 'https://picsum.photos/seed/m9/300/300', audioUrl: '', duration: 234 },
  { id: 'm10', title: 'Pularikalo', artist: 'K.S. Chithra', language: 'malayalam', mood: 'mixed', thumbnailUrl: 'https://picsum.photos/seed/m10/300/300', audioUrl: '', duration: 278 },

  // Kannada Songs
  { id: 'k1', title: 'Bombe Helutaithe', artist: 'Shankar Mahadevan', language: 'kannada', mood: 'energetic', thumbnailUrl: 'https://picsum.photos/seed/k1/300/300', audioUrl: '', duration: 267 },
  { id: 'k2', title: 'Yaarivanu', artist: 'Vijay Prakash', language: 'kannada', mood: 'energetic', thumbnailUrl: 'https://picsum.photos/seed/k2/300/300', audioUrl: '', duration: 289 },
  { id: 'k3', title: 'Onde Ondu Sari', artist: 'Sonu Nigam', language: 'kannada', mood: 'sad', thumbnailUrl: 'https://picsum.photos/seed/k3/300/300', audioUrl: '', duration: 298 },
  { id: 'k4', title: 'Neene Bari Neene', artist: 'Rajesh Krishnan', language: 'kannada', mood: 'sad', thumbnailUrl: 'https://picsum.photos/seed/k4/300/300', audioUrl: '', duration: 312 },
  { id: 'k5', title: 'Toogudeepa', artist: 'K.J. Yesudas', language: 'kannada', mood: 'relax', thumbnailUrl: 'https://picsum.photos/seed/k5/300/300', audioUrl: '', duration: 276 },
  { id: 'k6', title: 'Cheluvina Chittara', artist: 'Sonu Nigam', language: 'kannada', mood: 'relax', thumbnailUrl: 'https://picsum.photos/seed/k6/300/300', audioUrl: '', duration: 287 },
  { id: 'k7', title: 'Jaago Jaago', artist: 'Vijay Prakash', language: 'kannada', mood: 'happy', thumbnailUrl: 'https://picsum.photos/seed/k7/300/300', audioUrl: '', duration: 234 },
  { id: 'k8', title: 'Ee Sanje', artist: 'S.P. Balasubrahmanyam', language: 'kannada', mood: 'happy', thumbnailUrl: 'https://picsum.photos/seed/k8/300/300', audioUrl: '', duration: 256 },
  { id: 'k9', title: 'Naguva Nayana', artist: 'S.P. Balasubrahmanyam', language: 'kannada', mood: 'mixed', thumbnailUrl: 'https://picsum.photos/seed/k9/300/300', audioUrl: '', duration: 298 },
  { id: 'k10', title: 'Preethi Maadu', artist: 'Rajesh Krishnan', language: 'kannada', mood: 'mixed', thumbnailUrl: 'https://picsum.photos/seed/k10/300/300', audioUrl: '', duration: 267 },

  // Hindi Songs
  { id: 'h1', title: 'Senorita', artist: 'Vishal Dadlani', language: 'hindi', mood: 'energetic', thumbnailUrl: 'https://picsum.photos/seed/h1/300/300', audioUrl: '', duration: 234 },
  { id: 'h2', title: 'Badtameez Dil', artist: 'Benny Dayal', language: 'hindi', mood: 'energetic', thumbnailUrl: 'https://picsum.photos/seed/h2/300/300', audioUrl: '', duration: 267 },
  { id: 'h3', title: 'Tum Hi Ho', artist: 'Arijit Singh', language: 'hindi', mood: 'sad', thumbnailUrl: 'https://picsum.photos/seed/h3/300/300', audioUrl: '', duration: 298 },
  { id: 'h4', title: 'Channa Mereya', artist: 'Arijit Singh', language: 'hindi', mood: 'sad', thumbnailUrl: 'https://picsum.photos/seed/h4/300/300', audioUrl: '', duration: 312 },
  { id: 'h5', title: 'Ilahi', artist: 'Arijit Singh', language: 'hindi', mood: 'relax', thumbnailUrl: 'https://picsum.photos/seed/h5/300/300', audioUrl: '', duration: 276 },
  { id: 'h6', title: 'Agar Tum Saath Ho', artist: 'Alka Yagnik & Arijit Singh', language: 'hindi', mood: 'relax', thumbnailUrl: 'https://picsum.photos/seed/h6/300/300', audioUrl: '', duration: 289 },
  { id: 'h7', title: 'Gallan Goodiyaan', artist: 'Various', language: 'hindi', mood: 'happy', thumbnailUrl: 'https://picsum.photos/seed/h7/300/300', audioUrl: '', duration: 245 },
  { id: 'h8', title: 'London Thumakda', artist: 'Labh Janjua', language: 'hindi', mood: 'happy', thumbnailUrl: 'https://picsum.photos/seed/h8/300/300', audioUrl: '', duration: 256 },
  { id: 'h9', title: 'Kun Faya Kun', artist: 'A.R. Rahman', language: 'hindi', mood: 'mixed', thumbnailUrl: 'https://picsum.photos/seed/h9/300/300', audioUrl: '', duration: 321 },
  { id: 'h10', title: 'Kabira', artist: 'Tochi Raina & Rekha Bhardwaj', language: 'hindi', mood: 'mixed', thumbnailUrl: 'https://picsum.photos/seed/h10/300/300', audioUrl: '', duration: 287 },
]

export function getPlaylistByMoodAndLanguage(mood: Mood, language: Language): Song[] {
  return songsDatabase.filter((song) => song.mood === mood && song.language === language)
}

export function getAllSongsByLanguage(language: Language): Song[] {
  return songsDatabase.filter((song) => song.language === language)
}

export function getSongById(id: string): Song | undefined {
  return songsDatabase.find((song) => song.id === id)
}

export function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
}

export const moodEmojis: Record<Mood, string> = {
  energetic: '🔥',
  sad: '😢',
  relax: '😌',
  mixed: '🎵',
  happy: '😊',
}

export const moodDescriptions: Record<Mood, string> = {
  energetic: 'Get ready for an energetic playlist to boost your spirits!',
  sad: 'We have curated some soulful tracks to match your mood.',
  relax: 'Time to unwind with some calming melodies.',
  mixed: 'A perfect blend of tracks for your current vibe.',
  happy: 'Let the good vibes flow with these cheerful tunes!',
}

export const languageNames: Record<Language, string> = {
  tamil: 'Tamil',
  malayalam: 'Malayalam',
  kannada: 'Kannada',
  hindi: 'Hindi',
}

export const languageIcons: Record<Language, string> = {
  tamil: '🎭',
  malayalam: '🌴',
  kannada: '🏛️',
  hindi: '🎬',
}
