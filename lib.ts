// Core library functions for movie renaming

export interface ParsedFilename {
  title: string
  year: string | null
}

export interface MovieInfo {
  title: string
  year: string
  imdbId: string
}

export interface ProcessResult {
  success: boolean
  oldName: string
  newName?: string
  movieInfo?: MovieInfo
  reason?: string
}

interface OMDbResponse {
  Response: string
  Type?: string
  Title?: string
  Year?: string
  imdbID?: string
  Error?: string
}

// Common video file extensions
export const VIDEO_EXTENSIONS = ['.mkv', '.mp4', '.avi', '.mov', '.m4v', '.wmv', '.flv', '.webm']

// Extract movie title and year from filename
export function parseFilename(filename: string): ParsedFilename {
  // Remove extension
  const nameWithoutExt = filename.replace(/\.[^/.]+$/, '')

  // Try to find year pattern (1900-2099)
  const yearMatch = nameWithoutExt.match(/[([]?(19\d{2}|20\d{2})[)\]]?/)
  const year = yearMatch?.[1] ?? null

  // Extract title (everything before year, or entire name if no year)
  let title = year ? nameWithoutExt.substring(0, nameWithoutExt.indexOf(yearMatch[0])).trim() : nameWithoutExt

  // Clean up title: remove common tags, extra spaces, dots, underscores
  title = title
    .replace(/[._]/g, ' ')
    .replace(
      /\b(1080p|720p|480p|2160p|4K|BluRay|BRRip|WEBRip|WEB-DL|HDRip|DVDRip|HDTV|x264|x265|HEVC|AAC|AC3|DTS)\b/gi,
      '',
    )
    .replace(/\[.*?\]/g, '')
    .replace(/\(.*?\)/g, '')
    .replace(/\s+/g, ' ')
    .trim()

  return { title, year }
}

// Search for movie on OMDb API
export async function searchMovie(title: string, year: string | null): Promise<MovieInfo | null> {
  const apiKey = process.env.OMDB_API_KEY

  if (!apiKey) {
    throw new Error('OMDB_API_KEY environment variable not set. Get a free key at https://www.omdbapi.com/apikey.aspx')
  }

  const searchTitle = encodeURIComponent(title)
  const yearParam = year ? `&y=${year}` : ''
  const url = `https://www.omdbapi.com/?apikey=${apiKey}&t=${searchTitle}${yearParam}`

  try {
    const response = await fetch(url)
    const data = (await response.json()) as OMDbResponse

    if (data.Response === 'True' && data.Type === 'movie' && data.Title && data.Year && data.imdbID) {
      return {
        title: data.Title,
        year: data.Year,
        imdbId: data.imdbID,
      }
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    console.error(`Error searching for "${title}":`, errorMessage)
  }

  return null
}

// Generate Plex-compatible filename
export function generatePlexFilename(movieInfo: MovieInfo, extension: string): string {
  // Plex format: Movie Name (Year) {imdb-ttxxxxxx}.ext
  return `${movieInfo.title} (${movieInfo.year}) {imdb-${movieInfo.imdbId}}${extension}`
}
