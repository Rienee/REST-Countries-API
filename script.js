let allCountriesData = []; 

// The API endpoint to get all countries
const API_URL_ALL = 'https://restcountries.com/v3.1/all?fields=name,population,region,capital,flags,cca3';


const countriesContainer = document.querySelector('.countries-container');


const detailView = document.querySelector('.country-detail-view');
const detailContent = document.querySelector('.detail-content');
const backButton = document.querySelector('.back-button');


const searchInput = document.getElementById('search-input');
const regionFilter = document.getElementById('region-filter');


const body = document.body;
const themeSwitcher = document.getElementById('theme-switcher');
const moonIcon = themeSwitcher.querySelector('i');


function toggleTheme() {
   
    body.classList.toggle('dark-mode');

    
    const isDarkMode = body.classList.contains('dark-mode');
    
    if (isDarkMode) {
        themeSwitcher.innerHTML = '<i class="fas fa-moon"></i> Light Mode'; 
        
        localStorage.setItem('theme', 'dark');
    } else {
        themeSwitcher.innerHTML = '<i class="far fa-moon"></i> Dark Mode'; 
        
        localStorage.setItem('theme', 'light');
    }
}


function loadTheme() {
    const savedTheme = localStorage.getItem('theme');
    
    if (savedTheme === 'dark') {
        
        body.classList.add('dark-mode');
        themeSwitcher.innerHTML = '<i class="fas fa-moon"></i> Light Mode';
    } else {
        
        themeSwitcher.innerHTML = '<i class="far fa-moon"></i> Dark Mode';
    }
}

// --- Event Listeners and Initialization ---


themeSwitcher.addEventListener('click', toggleTheme);


loadTheme();

async function fetchCountries() {
    try {
       
        const response = await fetch(API_URL_ALL);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }


        const data = await response.json();

        
        console.log('Successfully fetched all countries:', data);

       
    allCountriesData = data; 

        displayCountries(data);

    } catch (error) {
       
        console.error('Could not fetch countries:', error);
        countriesContainer.innerHTML = '<p>Failed to load countries. Please check the console for errors.</p>';
    }
}

/**
 
 * @param {Array<Object>} countries 
 */
function displayCountries(countries) {
    
    countriesContainer.innerHTML = '';

    let allCardsHTML = '';

    countries.forEach(country => {
        const name = country.name.common;
        const population = country.population.toLocaleString();
        const region = country.region;
        const capital = country.capital ? country.capital[0] : 'N/A';

        const countryCardHTML = `
            <div class="country-card" data-country-code="${country.cca3}"> 
                <img src="${country.flags.svg}" alt="Flag of ${name}" class="country-flag">
                <div class="card-text">
                    <h2 class="country-name">${name}</h2>
                    <p><strong>Population:</strong> ${population}</p>
                    <p><strong>Region:</strong> ${region}</p>
                    <p><strong>Capital:</strong> ${capital}</p>
                </div>
            </div>
        `;
        allCardsHTML += countryCardHTML; 
    });

    
    countriesContainer.innerHTML = allCardsHTML;

    countriesContainer.removeEventListener('click', handleCardClick);
    countriesContainer.addEventListener('click', handleCardClick);
}

/**
  @param {Event} e 
/**
 * Event handler for clicking a country card
 */
function handleCardClick(e) {
    const card = e.target.closest('.country-card'); 
    if (card) {
        
        const countryCode = card.dataset.countryCode; 
        
        showCountryDetail(countryCode);
    }
}

// --- Initial Setup and Event Listeners ---

document.addEventListener('DOMContentLoaded', () => {
    
    themeSwitcher.addEventListener('click', toggleTheme); 
    loadTheme();
    
    
    searchInput.addEventListener('input', () => { 
        filterCountries();
    });

    regionFilter.addEventListener('change', () => { 
        filterCountries();
    });

    
   
    backButton.addEventListener('click', () => {
        toggleView(false);
    });

    fetchCountries();
});

// --- Routing/View Variables ---
const mainContent = document.querySelector('.main-content');

function filterCountries() {
    const searchText = searchInput.value.toLowerCase().trim();
    const selectedRegion = regionFilter.value;

    let filteredCountries = allCountriesData.filter(country => {
        const matchesSearch = country.name.common.toLowerCase().includes(searchText);
        
        const matchesRegion = selectedRegion ? country.region === selectedRegion : true;

        return matchesSearch && matchesRegion;
    });

    displayCountries(filteredCountries);
}

/**
 
  @param {boolean} showDetail 
 */
function toggleView(showDetail) {
    if (showDetail) {
        
        mainContent.style.display = 'none';
        detailView.style.display = 'block';
    } else {
       
        mainContent.style.display = 'block';
        detailView.style.display = 'none';
        
        detailContent.innerHTML = ''; 
    }
}


if (backButton) { 
    backButton.addEventListener('click', () => {
        toggleView(false);
    });
} else {
    
    console.error("Back button element not found. Check selector '.back-button'");
}

/**

 @param {string} countryName 
 */
async function showCountryDetail(countryCode) {
    
    toggleView(true);
    detailContent.innerHTML = '<p>Loading country details...</p>';

    try {
        
        const DETAIL_API_URL = `https://restcountries.com/v3.1/alpha/${countryCode}`;
        
        const response = await fetch(DETAIL_API_URL);
        if (!response.ok) {
            throw new Error(`Failed to load details for code: ${countryCode}`);
        }
        
        const data = await response.json();
        const country = data[0]; 

         console.log('Detail API Success! Country Data:', country); 

        
        renderCountryDetail(country);

    } catch (error) {
        console.error('Error fetching country detail:', error);
        
        detailContent.innerHTML = `<p>Error loading details. Please check the console for status.</p>`;
    }
}

/**
  @param {Object} country 
 */
function renderCountryDetail(country) {
    //  function to extract complex, nested API data
    const getNestedValue = (obj) => Object.values(obj || {}).map(item => item.name).join(', ') || 'N/A';
    const getCurrencies = (obj) => Object.values(obj || {}).map(item => item.name).join(', ') || 'N/A';
    const getLanguages = (obj) => Object.values(obj || {}).join(', ') || 'N/A';

    const detailHTML = `
        <img src="${country.flags.svg}" alt="Flag of ${country.name.common}" class="detail-flag">
        <div class="detail-info">
            <h2>${country.name.common}</h2>
            <div class="detail-columns">
                <div>
                    <p><strong>Native Name:</strong> ${getNestedValue(country.name.nativeName) || country.name.common}</p>
                    <p><strong>Population:</strong> ${country.population.toLocaleString()}</p>
                    <p><strong>Region:</strong> ${country.region}</p>
                    <p><strong>Sub Region:</strong> ${country.subregion || 'N/A'}</p>
                    <p><strong>Capital:</strong> ${country.capital ? country.capital[0] : 'N/A'}</p>
                </div>
                <div>
                    <p><strong>Top Level Domain:</strong> ${country.tld ? country.tld[0] : 'N/A'}</p>
                    <p><strong>Currencies:</strong> ${getCurrencies(country.currencies)}</p>
                    <p><strong>Languages:</strong> ${getLanguages(country.languages)}</p>
                </div>
            </div>
            
            <div class="border-countries">
                <strong>Border Countries:</strong>
                <div class="border-buttons-container">
                    ${country.borders ? country.borders.map(code => 
                        `<button class="border-button" data-country-code="${code}">Loading...</button>`
                    ).join('') : 'None'}
                </div>
            </div>
        </div>
    `;

    detailContent.innerHTML = detailHTML;

    resolveBorderCountries(country.borders);
    
}

/**

 */
function attachBorderButtonListeners() {
    const borderButtons = document.querySelectorAll('.border-button');
    borderButtons.forEach(button => {
        
        button.removeEventListener('click', handleBorderClick); 
        button.addEventListener('click', handleBorderClick);
    });
}

/**

  @param {Event} e 
 */
function handleBorderClick(e) {
    const code = e.target.dataset.countryCode;
    if (code) {
       
        showCountryDetail(code); 
    }
}

/**

 * @param {Array<string>} borderCodes 
 */
async function resolveBorderCountries(borderCodes) {
    if (!borderCodes || borderCodes.length === 0) return;

    const codesQuery = borderCodes.join(',');

    // Fetch the name for only the countries whose codes were provided
    const BORDER_API_URL = `https://restcountries.com/v3.1/alpha?codes=${codesQuery}&fields=name,cca3`;

    try {
        const response = await fetch(BORDER_API_URL);
        if (!response.ok) {
            throw new Error('Failed to resolve border country codes.');
        }
        const data = await response.json();

        
        const nameMap = data.reduce((acc, country) => {
            acc[country.cca3] = country.name.common;
            return acc;
        }, {});
        
        
        const borderButtons = document.querySelectorAll('.border-button');
        
        borderButtons.forEach(button => {
            const code = button.dataset.countryCode;
            const name = nameMap[code] || code; 
            button.textContent = name;
        });

      
        attachBorderButtonListeners();

    } catch (error) {
        console.error('Error resolving border codes:', error);
    }
}