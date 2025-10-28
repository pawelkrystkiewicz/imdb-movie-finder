// Mock OMDb API responses for testing

export const mockApiResponses = {
  theMatrix: {
    Response: 'True',
    Type: 'movie',
    Title: 'The Matrix',
    Year: '1999',
    imdbID: 'tt0133093',
  },
  inception: {
    Response: 'True',
    Type: 'movie',
    Title: 'Inception',
    Year: '2010',
    imdbID: 'tt1375666',
  },
  darkKnight: {
    Response: 'True',
    Type: 'movie',
    Title: 'The Dark Knight',
    Year: '2008',
    imdbID: 'tt0468569',
  },
  avengersEndgame: {
    Response: 'True',
    Type: 'movie',
    Title: 'Avengers: Endgame',
    Year: '2019',
    imdbID: 'tt4154796',
  },
  notFound: {
    Response: 'False',
    Error: 'Movie not found!',
  },
  notAMovie: {
    Response: 'True',
    Type: 'series',
    Title: 'Breaking Bad',
    Year: '2008-2013',
    imdbID: 'tt0903747',
  },
}

export const createMockMovieInfo = (title: string, year: string, imdbId: string) => ({
  title,
  year,
  imdbId,
})
