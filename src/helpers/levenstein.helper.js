/** Distances entre word1 et chaque début de word2 (le dernier élément concerne word2 entier). */
function damerauLevenshtein(word1, word2) {
  const len1 = word1.length;
  const len2 = word2.length;


    const matrix = Array(len1 + 1).fill().map(() => Array(len2 + 1).fill(0));

    for (let i = 0; i <= len1; i++) {
      matrix[i][0] = i;
    }
  
    for (let j = 0; j <= len2; j++) {
      matrix[0][j] = j;
    }
  
    for (let i = 1; i <= len1; i++) {
      for (let j = 1; j <= len2; j++) {
        const cost = word1[i - 1] === word2[j - 1] ? 0 : 1;
        matrix[i][j] = Math.min(
          matrix[i - 1][j] + 1,    // deletion
          matrix[i][j - 1] + 1,    // insertion
          matrix[i - 1][j - 1] + cost  // substitution
        );
        if (i > 1 && j > 1 && word1[i - 1] === word2[j - 2] && word1[i - 2] === word2[j - 1]) {
          matrix[i][j] = Math.min(matrix[i][j], matrix[i - 2][j - 2] + cost);  // transposition
        }
      }
    }

    return matrix[len1];
}


export const simpleSearch = (query, options = [], caseSensitive = false, attributes = []) => {
  // Convert query to lowercase if caseSensitive is false
  if (!caseSensitive) {
    query = query.toLowerCase();
  }

  // Filter options based on search query
  let exactMatch = null;
  let filteredOptions = options.filter(option => {
    // Loop through each attribute of the option object
    for (let attribute of attributes) {
      // Convert attribute value to lowercase if caseSensitive is false
      let value = caseSensitive ? option[attribute] : option[attribute].toLowerCase();
      
      // Check if the attribute value is an exact match
      if (typeof value === 'string' && value === query) {
        exactMatch = option; // Store the exact match
        return false; // Exclude the option from the result
      }

      // Check if the attribute value includes the search query
      if (typeof value === 'string' && value.includes(query)) {
        return true; // Include the option in the result
      }
    }
    return false; // Exclude the option from the result
  });

  // Return the exact match if found
  if (exactMatch) {
    return [exactMatch];
  }

  // Return the filtered options
  return filteredOptions;
}


/**
 * Recherche tolérante aux fautes de frappe et aux mots incomplets, résultats les plus proches d'abord.
 * Chaque mot cherché doit ressembler à un mot de l'option. Fautes admises : aucune jusqu'à 2 lettres,
 * 1 jusqu'à 5, puis 2 (au plus maxDistance). Accents ignorés, sauf si caseSensitive.
 */
export const fuzzySearch = (query, options = [], caseSensitive = false, attributes = [], maxDistance = 2) => {
  const normalize = (text) =>
    caseSensitive ? text : text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
  const getWords = (text) => normalize(text).split(/\s+/).filter(Boolean)

  const queryWords = getWords(query)
  if (!queryWords.length) return options

  const matches = []
  for (const option of options) {
    const texts = attributes.flatMap((attribute) => getAttributeTexts(option, attribute.split(".")))
    if (texts.some((text) => getWords(text).join(" ") === queryWords.join(" "))) {
      matches.push({ option, score: -1 })
      continue
    }
    const words = texts.flatMap(getWords)
    const distances = queryWords.map((queryWord) => {
      const distance = Math.min(...words.map((word) => partialDistance(queryWord, word)))
      return distance <= Math.min(maxDistance, Math.floor(queryWord.length / 3)) ? distance : Infinity
    })
    const score = distances.reduce((total, distance) => total + distance, 0)
    if (score !== Infinity) matches.push({ option, score })
  }

  // Une correspondance exacte est renvoyée seule
  const exactMatches = matches.filter(({ score }) => score === -1)
  return (exactMatches.length ? exactMatches : matches.sort((a, b) => a.score - b.score)).map(({ option }) => option)
}

/** Distance entre le mot cherché et le mot, ou son début ; 0 si le mot le contient. */
function partialDistance(queryWord, word) {
  if (word.includes(queryWord)) return 0
  return Math.min(...damerauLevenshtein(queryWord, word))
}

/** Textes d'un attribut, imbriqué ou non : "name", "author.lastName", "tags.name" (tags étant un tableau). */
function getAttributeTexts(value, [key, ...path]) {
  if (value === null || value === undefined) return []
  if (Array.isArray(value)) return value.flatMap((item) => getAttributeTexts(item, [key, ...path]))
  return key === undefined ? [String(value)] : getAttributeTexts(value[key], path)
}
