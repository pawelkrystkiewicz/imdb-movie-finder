import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { searchMovie } from '../lib'
import { mockApiResponses } from './fixtures/mock-api-responses'

describe('searchMovie', () => {
  const originalEnv = process.env
  const originalFetch = global.fetch

  beforeEach(() => {
    process.env = { ...originalEnv, OMDB_API_KEY: 'test-api-key' }
  })

  afterEach(() => {
    process.env = originalEnv
    global.fetch = originalFetch
    vi.restoreAllMocks()
  })

  it('should throw error when API key is not set', async () => {
    delete process.env.OMDB_API_KEY

    await expect(searchMovie('The Matrix', '1999')).rejects.toThrow(
      'OMDB_API_KEY environment variable not set',
    )
  })

  it('should return movie info for valid movie', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      json: async () => mockApiResponses.theMatrix,
    })

    const result = await searchMovie('The Matrix', '1999')

    expect(result).toEqual({
      title: 'The Matrix',
      year: '1999',
      imdbId: 'tt0133093',
    })
    expect(global.fetch).toHaveBeenCalledWith(
      'https://www.omdbapi.com/?apikey=test-api-key&t=The%20Matrix&y=1999',
    )
  })

  it('should search without year when year is null', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      json: async () => mockApiResponses.inception,
    })

    const result = await searchMovie('Inception', null)

    expect(result).toEqual({
      title: 'Inception',
      year: '2010',
      imdbId: 'tt1375666',
    })
    expect(global.fetch).toHaveBeenCalledWith(
      'https://www.omdbapi.com/?apikey=test-api-key&t=Inception',
    )
  })

  it('should return null when movie is not found', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      json: async () => mockApiResponses.notFound,
    })

    const result = await searchMovie('NonExistentMovie', '2025')

    expect(result).toBeNull()
  })

  it('should return null when result is not a movie (TV series)', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      json: async () => mockApiResponses.notAMovie,
    })

    const result = await searchMovie('Breaking Bad', '2008')

    expect(result).toBeNull()
  })

  it('should handle API errors gracefully', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    global.fetch = vi.fn().mockRejectedValue(new Error('Network error'))

    const result = await searchMovie('Test Movie', '2020')

    expect(result).toBeNull()
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      'Error searching for "Test Movie":',
      'Network error',
    )
  })

  it('should handle missing required fields in response', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      json: async () => ({
        Response: 'True',
        Type: 'movie',
        Title: 'Test Movie',
        // Missing Year and imdbID
      }),
    })

    const result = await searchMovie('Test Movie', '2020')

    expect(result).toBeNull()
  })

  it('should encode special characters in title', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      json: async () => ({
        Response: 'True',
        Type: 'movie',
        Title: 'Spider-Man: Into the Spider-Verse',
        Year: '2018',
        imdbID: 'tt4633694',
      }),
    })

    await searchMovie('Spider-Man: Into the Spider-Verse', '2018')

    expect(global.fetch).toHaveBeenCalledWith(
      'https://www.omdbapi.com/?apikey=test-api-key&t=Spider-Man%3A%20Into%20the%20Spider-Verse&y=2018',
    )
  })

  it('should handle multiple API calls with different movies', async () => {
    global.fetch = vi
      .fn()
      .mockResolvedValueOnce({
        json: async () => mockApiResponses.theMatrix,
      })
      .mockResolvedValueOnce({
        json: async () => mockApiResponses.inception,
      })

    const result1 = await searchMovie('The Matrix', '1999')
    const result2 = await searchMovie('Inception', '2010')

    expect(result1?.imdbId).toBe('tt0133093')
    expect(result2?.imdbId).toBe('tt1375666')
  })
})
