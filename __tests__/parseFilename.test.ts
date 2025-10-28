import { describe, it, expect } from 'vitest'
import { parseFilename } from '../lib'

describe('parseFilename', () => {
  describe('standard format with year', () => {
    it('should parse movie with dots and year', () => {
      const result = parseFilename('The.Matrix.1999.1080p.BluRay.x264.mkv')
      expect(result.title).toBe('The Matrix')
      expect(result.year).toBe('1999')
    })

    it('should parse movie with underscores and year', () => {
      const result = parseFilename('avengers_endgame.2019.WEBRip.mp4')
      expect(result.title).toBe('avengers endgame')
      expect(result.year).toBe('2019')
    })

    it('should parse simple movie with year', () => {
      const result = parseFilename('Inception.2010.720p.BluRay.mp4')
      expect(result.title).toBe('Inception')
      expect(result.year).toBe('2010')
    })
  })

  describe('year with brackets or parentheses', () => {
    it('should parse year in brackets', () => {
      const result = parseFilename('Fight.Club.[1999].1080p.mkv')
      expect(result.title).toBe('Fight Club')
      expect(result.year).toBe('1999')
    })

    it('should parse year in parentheses', () => {
      const result = parseFilename('Pulp.Fiction.(1994).BluRay.mkv')
      expect(result.title).toBe('Pulp Fiction')
      expect(result.year).toBe('1994')
    })
  })

  describe('quality tags removal', () => {
    it('should remove multiple quality tags', () => {
      const result = parseFilename('The.Shawshank.Redemption.1994.1080p.BluRay.x264.AAC.DTS.mkv')
      expect(result.title).toBe('The Shawshank Redemption')
      expect(result.year).toBe('1994')
    })

    it('should remove 4K and HEVC tags', () => {
      const result = parseFilename('Forrest.Gump.1994.2160p.4K.BluRay.x265.HEVC.mp4')
      expect(result.title).toBe('Forrest Gump')
      expect(result.year).toBe('1994')
    })

    it('should remove WEB-DL and HDRip tags', () => {
      const result = parseFilename('Example.Movie.2020.WEB-DL.HDRip.mp4')
      expect(result.title).toBe('Example Movie')
      expect(result.year).toBe('2020')
    })
  })

  describe('edge cases', () => {
    it('should handle movie without year', () => {
      const result = parseFilename('Some.Random.Movie.mkv')
      expect(result.title).toBe('Some Random Movie')
      expect(result.year).toBeNull()
    })

    it('should handle long titles', () => {
      const result = parseFilename('The.Lord.of.the.Rings.The.Fellowship.of.the.Ring.2001.Extended.Edition.mkv')
      expect(result.title).toBe('The Lord of the Rings The Fellowship of the Ring')
      expect(result.year).toBe('2001')
    })

    it('should handle hyphens in title', () => {
      const result = parseFilename('Spider-Man.Into.the.Spider-Verse.2018.1080p.mp4')
      expect(result.title).toBe('Spider-Man Into the Spider-Verse')
      expect(result.year).toBe('2018')
    })

    it('should handle year at start of 20th century', () => {
      const result = parseFilename('Some.Movie.1900.mkv')
      expect(result.title).toBe('Some Movie')
      expect(result.year).toBe('1900')
    })

    it('should handle year at end of 21st century', () => {
      const result = parseFilename('Future.Movie.2099.mkv')
      expect(result.title).toBe('Future Movie')
      expect(result.year).toBe('2099')
    })
  })

  describe('different file extensions', () => {
    it('should handle .avi extension', () => {
      const result = parseFilename('Example.Movie.2020.avi')
      expect(result.title).toBe('Example Movie')
      expect(result.year).toBe('2020')
    })

    it('should handle .mov extension', () => {
      const result = parseFilename('Another.Movie.2021.mov')
      expect(result.title).toBe('Another Movie')
      expect(result.year).toBe('2021')
    })

    it('should handle .webm extension', () => {
      const result = parseFilename('Test.Movie.2022.webm')
      expect(result.title).toBe('Test Movie')
      expect(result.year).toBe('2022')
    })
  })

  describe('whitespace handling', () => {
    it('should remove extra spaces', () => {
      const result = parseFilename('Movie   With   Spaces.2020.mkv')
      expect(result.title).toBe('Movie With Spaces')
      expect(result.year).toBe('2020')
    })

    it('should trim leading and trailing spaces', () => {
      const result = parseFilename('  Movie.Title.2020.mkv  ')
      expect(result.title).toBe('Movie Title')
      expect(result.year).toBe('2020')
    })
  })
})
