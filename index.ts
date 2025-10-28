import fs from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'
import {
  parseFilename,
  searchMovie,
  generatePlexFilename,
  VIDEO_EXTENSIONS,
  type ProcessResult,
} from './lib.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// Main processing function
async function processMovies(folderPath: string, dryRun = true): Promise<void> {
  try {
    const files = await fs.readdir(folderPath)
    const videoFiles = files.filter(file => VIDEO_EXTENSIONS.includes(path.extname(file).toLowerCase()))

    console.log(`Found ${videoFiles.length} video file(s)\n`)

    if (dryRun) {
      console.log('🔍 DRY RUN MODE - No files will be renamed\n')
    }

    const results: ProcessResult[] = []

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
            const errorMessage = error instanceof Error ? error.message : 'Unknown error'
            console.error(`  ❌ Error renaming: ${errorMessage}\n`)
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
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    console.error('Error:', errorMessage)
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
