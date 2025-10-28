# IMDB Movie finder

Automatically rename movie files to match Plex naming conventions with IMDb IDs.

## What This Does

Takes messy movie filenames like:

```sh
The.Matrix.1999.1080p.BluRay.x264.mkv
avengers_endgame.2019.WEBRip.mp4
```

And renames them to Plex format:

```sh
The Matrix (1999) {imdb-tt0133093}.mkv
Avengers Endgame (2019) {imdb-tt4154796}.mp4
```

## Requirements

- Node.js (v18 or higher recommended)
- OMDb API key (free tier available)

## Setup

### 1. Get OMDb API Key

1. Go to <https://www.omdbapi.com/apikey.aspx>
2. Select FREE tier (1,000 requests/day)
3. Enter your email and activate the key
4. Check your email for the API key

### 2. Install Dependencies

This is a vanilla Node.js script with ES modules. No npm packages needed.

### 3. Set API Key

Create a `.env` file in the project root:

```bash
OMDB_API_KEY=your_api_key_here
```

Or set as environment variable:

```bash
export OMDB_API_KEY=your_api_key_here
```

## Usage

### Preview Changes (Dry Run)

```bash
node rename-movies.js /path/to/movies
```

### Actually Rename Files

```bash
node rename-movies.js /path/to/movies --rename
```

### Use Current Directory

```bash
node rename-movies.js
```

## How It Works

1. **Scans folder** for video files (.mkv, .mp4, .avi, .mov, .m4v, .wmv, .flv, .webm)
2. **Parses filenames** to extract movie title and year
3. **Searches OMDb API** for correct movie information and IMDb ID
4. **Generates new filename** in Plex format: `Movie Title (Year) {imdb-ttXXXXXXX}.ext`
5. **Renames files** (only when --rename flag is used)

## Plex Naming Convention

The script follows Plex's recommended naming format:

```sh
Movie Title (Year) {imdb-ttXXXXXXX}.extension
```

This format ensures:

- Plex correctly identifies your movies
- Proper metadata fetching
- Correct movie matching even with common titles

Reference: <https://support.plex.tv/articles/naming-and-organizing-your-movie-media-files/>

## Features

- **Dry run mode** - Preview all changes before committing
- **Smart parsing** - Removes quality tags (1080p, BluRay, etc.) and cleans up filenames
- **Year detection** - Extracts year from filename to improve matching accuracy
- **Rate limiting** - Built-in 200ms delay between API calls to respect rate limits
- **Multiple formats** - Supports all common video file extensions
- **Error handling** - Continues processing if individual files fail

## Supported Video Formats

- .mkv
- .mp4
- .avi
- .mov
- .m4v
- .wmv
- .flv
- .webm

## Example Output

```sh
Plex Movie Renamer
============================================================
Folder: /Users/you/Movies

Found 3 video file(s)

🔍 DRY RUN MODE - No files will be renamed

Processing: inception.2010.1080p.mkv
  Extracted: "inception" (2010)
  ✓ Found: Inception (2010) [tt1375666]
  → New name: Inception (2010) {imdb-tt1375666}.mkv

Processing: The.Dark.Knight.2008.BluRay.mp4
  Extracted: "The Dark Knight" (2008)
  ✓ Found: The Dark Knight (2008) [tt0468569]
  → New name: The Dark Knight (2008) {imdb-tt0468569}.mp4

============================================================
SUMMARY
============================================================
Total files: 2
Successfully processed: 2
Failed: 0

To actually rename the files, run with --rename flag
```

## Troubleshooting

### "OMDB_API_KEY environment variable not set"

- Make sure you've created a `.env` file or set the environment variable
- Check that your API key is valid and activated via email

### Movie not found

- The script tries to extract title and year from filename
- If extraction fails, movie may not be found
- Manually rename unclear files to include title and year
- Example: `movie1.mkv` → `The Matrix 1999.mkv`

### API rate limit

- Free tier: 1,000 requests/day
- Script includes 200ms delay between requests
- If you hit the limit, wait 24 hours or upgrade to paid tier

### File already exists

- Script won't overwrite existing files
- Check if target filename already exists in folder

## Development Notes for Claude Code

### Project Structure

```sh
plex-movie-renamer/
├── rename-movies.js    # Main script
├── .env               # API key (create this)
└── README.md          # This file
```

### Key Functions

- `parseFilename(filename)` - Extracts title and year from filename
- `searchMovie(title, year)` - Queries OMDb API for movie info
- `generatePlexFilename(movieInfo, extension)` - Creates Plex-formatted name
- `processMovies(folderPath, dryRun)` - Main processing loop

### Extension Ideas

- [ ] Add TV show support with S00E00 format
- [ ] Create individual movie folders (Plex best practice)
- [ ] Support for movie collections/franchises
- [ ] Alternative API support (TMDb)
- [ ] Batch processing with config file
- [ ] Undo/rollback functionality
- [ ] Progress bar for large libraries
- [ ] Handle duplicate movies
- [ ] Special editions and versions (Extended, Director's Cut, etc.)

### Testing

To test without API calls, mock the `searchMovie` function to return test data.

## License

MIT

## Credits

Uses OMDb API (<https://www.omdbapi.com/>) for movie data.
