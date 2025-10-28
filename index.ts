import fs from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// Common video file extensions
const VIDEO_EXTENSIONS = ['.mkv', '.mp4', '.avi', '.mov', '.m4v', '.wmv', '.flv', '.webm']

// Extract movie title and year from filename
function parseFilename(filename) {
  // Remove extension
  const nameWithoutExt = path.parse(filename).name

  // Try to find year pattern (1900-2099)
  const yearMatch = nameWithoutExt.match(/[(\[]?(19\d{2}|20\d{2})[)\]]?/)
  const year = yearMatch ? yearMatch[1] : null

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
async function searchMovie(title, year) {
  const apiKey = process.env.OMDB_API_KEY

  if (!apiKey) {
    throw new Error('OMDB_API_KEY environment variable not set. Get a free key at https://www.omdbapi.com/apikey.aspx')
  }

  const searchTitle = encodeURIComponent(title)
  const yearParam = year ? `&y=${year}` : ''
  const url = `https://www.omdbapi.com/?apikey=${apiKey}&t=${searchTitle}${yearParam}`

  try {
    const response = await fetch(url)
    const data = await response.json()

    if (data.Response === 'True' && data.Type === 'movie') {
      return {
        title: data.Title,
        year: data.Year,
        imdbId: data.imdbID,
      }
    }
  } catch (error) {
    console.error(`Error searching for "${title}":`, error.message)
  }

  return null
}

// Generate Plex-compatible filename
function generatePlexFilename(movieInfo, extension) {
  // Plex format: Movie Name (Year) {imdb-ttxxxxxx}.ext
  return `${movieInfo.title} (${movieInfo.year}) {imdb-${movieInfo.imdbId}}${extension}`
}

// Main processing function
async function processMovies(folderPath, dryRun = true) {
  try {
    const files = await fs.readdir(folderPath)
    const videoFiles = files.filter(file => VIDEO_EXTENSIONS.includes(path.extname(file).toLowerCase()))

    console.log(`Found ${videoFiles.length} video file(s)\n`)

    if (dryRun) {
      console.log('🔍 DRY RUN MODE - No files will be renamed\n')
    }

    const results = []

    for (const file of videoFiles) {
      console.log(`Processing: ${file}`)

      const { title, year } = parseFilename(file)
      console.log(`  Extracted: "${title}" ${year ? `(${year})` : '(no year)'}`)

      const movieInfo = await searchMovie(title, year)

      if (movieInfo) {
        const extension = path.extname(file)
        const newFilename = generatePlexFilename(movieInfo, extension)
        const oldPath = path.join(folderPath, file)
        const newPath = path.join(folderPath, newFilename)

        console.log(`  ✓ Found: ${movieInfo.title} (${movieInfo.year}) [${movieInfo.imdbId}]`)
        console.log(`  → New name: ${newFilename}\n`)

        results.push({
          success: true,
          oldName: file,
          newName: newFilename,
          movieInfo,
        })

        if (!dryRun) {
          try {
            await fs.rename(oldPath, newPath)
            console.log(`  ✅ Renamed successfully\n`)
          } catch (error) {
            console.error(`  ❌ Error renaming: ${error.message}\n`)
            results[results.length - 1].success = false
          }
        }
      } else {
        console.log(`  ✗ Could not find movie information\n`)
        results.push({
          success: false,
          oldName: file,
          reason: 'Not found',
        })
      }

      // Rate limiting: wait 200ms between API calls
      await new Promise(resolve => setTimeout(resolve, 200))
    }

    // Summary
    console.log('\n' + '='.repeat(60))
    console.log('SUMMARY')
    console.log('='.repeat(60))
    const successful = results.filter(r => r.success).length
    console.log(`Total files: ${results.length}`)
    console.log(`Successfully processed: ${successful}`)
    console.log(`Failed: ${results.length - successful}`)

    if (dryRun) {
      console.log('\nTo actually rename the files, run with --rename flag')
    }
  } catch (error) {
    console.error('Error:', error.message)
  }
}

// CLI
const args = process.argv.slice(2)
const folderPath = args[0] || '.'
const dryRun = !args.includes('--rename')

console.log('Plex Movie Renamer')
console.log('='.repeat(60))
console.log(`Folder: ${path.resolve(folderPath)}\n`)

processMovies(folderPath, dryRun)
