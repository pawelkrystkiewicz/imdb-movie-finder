import { describe, it, expect } from 'vitest'
import { generatePlexFilename, type MovieInfo } from '../lib'

describe('generatePlexFilename', () => {
  it('should generate Plex format with .mkv extension', () => {
    const movieInfo: MovieInfo = {
      title: 'The Matrix',
      year: '1999',
      imdbId: 'tt0133093',
    }
    const result = generatePlexFilename(movieInfo, '.mkv')
    expect(result).toBe('The Matrix (1999) {imdb-tt0133093}.mkv')
  })

  it('should generate Plex format with .mp4 extension', () => {
    const movieInfo: MovieInfo = {
      title: 'Inception',
      year: '2010',
      imdbId: 'tt1375666',
    }
    const result = generatePlexFilename(movieInfo, '.mp4')
    expect(result).toBe('Inception (2010) {imdb-tt1375666}.mp4')
  })

  it('should handle movie with colon in title', () => {
    const movieInfo: MovieInfo = {
      title: 'Avengers: Endgame',
      year: '2019',
      imdbId: 'tt4154796',
    }
    const result = generatePlexFilename(movieInfo, '.mp4')
    expect(result).toBe('Avengers: Endgame (2019) {imdb-tt4154796}.mp4')
  })

  it('should handle long movie titles', () => {
    const movieInfo: MovieInfo = {
      title: 'The Lord of the Rings: The Fellowship of the Ring',
      year: '2001',
      imdbId: 'tt0120737',
    }
    const result = generatePlexFilename(movieInfo, '.mkv')
    expect(result).toBe('The Lord of the Rings: The Fellowship of the Ring (2001) {imdb-tt0120737}.mkv')
  })

  it('should handle different file extensions', () => {
    const movieInfo: MovieInfo = {
      title: 'Test Movie',
      year: '2020',
      imdbId: 'tt1234567',
    }

    expect(generatePlexFilename(movieInfo, '.avi')).toBe('Test Movie (2020) {imdb-tt1234567}.avi')
    expect(generatePlexFilename(movieInfo, '.mov')).toBe('Test Movie (2020) {imdb-tt1234567}.mov')
    expect(generatePlexFilename(movieInfo, '.m4v')).toBe('Test Movie (2020) {imdb-tt1234567}.m4v')
    expect(generatePlexFilename(movieInfo, '.wmv')).toBe('Test Movie (2020) {imdb-tt1234567}.wmv')
    expect(generatePlexFilename(movieInfo, '.flv')).toBe('Test Movie (2020) {imdb-tt1234567}.flv')
    expect(generatePlexFilename(movieInfo, '.webm')).toBe('Test Movie (2020) {imdb-tt1234567}.webm')
  })

  it('should preserve exact movie title from API', () => {
    const movieInfo: MovieInfo = {
      title: 'Dr. Strangelove or: How I Learned to Stop Worrying and Love the Bomb',
      year: '1964',
      imdbId: 'tt0057012',
    }
    const result = generatePlexFilename(movieInfo, '.mkv')
    expect(result).toBe(
      'Dr. Strangelove or: How I Learned to Stop Worrying and Love the Bomb (1964) {imdb-tt0057012}.mkv',
    )
  })

  it('should handle movies with special characters', () => {
    const movieInfo: MovieInfo = {
      title: '3:10 to Yuma',
      year: '2007',
      imdbId: 'tt0381849',
    }
    const result = generatePlexFilename(movieInfo, '.mp4')
    expect(result).toBe('3:10 to Yuma (2007) {imdb-tt0381849}.mp4')
  })
})
