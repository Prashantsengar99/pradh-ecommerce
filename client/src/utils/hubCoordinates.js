// ============================================================
// 🗺️ HUB COORDINATES — PRADH DESI FUEL
// India ke major cities + transit hubs ke lat/lng coordinates.
// TrackingMap.jsx isse import karta hai to city name -> coordinates laata hai.
//
// SOURCE (warehouse): Noida, UP — yahan se sab packages ship hote hain.
// Naya city add karna ho to neeche object mein entry daal do.
// ============================================================

// 🏭 TERA WAREHOUSE — Noida, UP (source pin hamesha yahan)
export const WAREHOUSE = {
  city: 'Noida',
  state: 'Uttar Pradesh',
  lat: 28.5355,
  lng: 77.3910,
  label: '🏭 Warehouse (Noida)',
};

// 📍 INDIA MAJOR CITIES — coordinates lookup table
// Key = lowercase city name (lookup case-insensitive hota hai).
export const INDIA_HUBS = {
  // UP
  'noida': { lat: 28.5355, lng: 77.3910, state: 'Uttar Pradesh' },
  'ghaziabad': { lat: 28.6692, lng: 77.4538, state: 'Uttar Pradesh' },
  'greater noida': { lat: 28.4744, lng: 77.5030, state: 'Uttar Pradesh' },
  'lucknow': { lat: 26.8467, lng: 80.9462, state: 'Uttar Pradesh' },
  'kanpur': { lat: 26.4499, lng: 80.3319, state: 'Uttar Pradesh' },
  'agra': { lat: 27.1767, lng: 78.0081, state: 'Uttar Pradesh' },
  'varanasi': { lat: 25.3176, lng: 82.9739, state: 'Uttar Pradesh' },
  'prayagraj': { lat: 25.4358, lng: 81.8463, state: 'Uttar Pradesh' },
  'allahabad': { lat: 25.4358, lng: 81.8463, state: 'Uttar Pradesh' },
  'gorakhpur': { lat: 26.7606, lng: 83.3732, state: 'Uttar Pradesh' },
  'meerut': { lat: 28.9845, lng: 77.7064, state: 'Uttar Pradesh' },
  'bareilly': { lat: 28.3670, lng: 79.4304, state: 'Uttar Pradesh' },
  'aligarh': { lat: 27.8974, lng: 78.0880, state: 'Uttar Pradesh' },
  'moradabad': { lat: 28.8386, lng: 78.7733, state: 'Uttar Pradesh' },
  'saharanpur': { lat: 29.9682, lng: 77.5550, state: 'Uttar Pradesh' },
  'mathura': { lat: 27.4924, lng: 77.6737, state: 'Uttar Pradesh' },

  // Delhi NCR
  'delhi': { lat: 28.7041, lng: 77.1025, state: 'Delhi' },
  'new delhi': { lat: 28.6139, lng: 77.2090, state: 'Delhi' },
  'faridabad': { lat: 28.4089, lng: 77.3178, state: 'Haryana' },
  'gurugram': { lat: 28.4595, lng: 77.0266, state: 'Haryana' },
  'gurgaon': { lat: 28.4595, lng: 77.0266, state: 'Haryana' },

  // Maharashtra
  'mumbai': { lat: 19.0760, lng: 72.8777, state: 'Maharashtra' },
  'pune': { lat: 18.5204, lng: 73.8567, state: 'Maharashtra' },
  'nagpur': { lat: 21.1458, lng: 79.0882, state: 'Maharashtra' },
  'nashik': { lat: 19.9975, lng: 73.7898, state: 'Maharashtra' },
  'aurangabad': { lat: 19.8762, lng: 75.3433, state: 'Maharashtra' },
  'thane': { lat: 19.2183, lng: 72.9781, state: 'Maharashtra' },
  'navi mumbai': { lat: 19.0330, lng: 73.0297, state: 'Maharashtra' },

  // Karnataka
  'bangalore': { lat: 12.9716, lng: 77.5946, state: 'Karnataka' },
  'bengaluru': { lat: 12.9716, lng: 77.5946, state: 'Karnataka' },
  'mysore': { lat: 12.2958, lng: 76.6284, state: 'Karnataka' },
  'mysuru': { lat: 12.2958, lng: 76.6284, state: 'Karnataka' },
  'mangalore': { lat: 12.9141, lng: 74.8560, state: 'Karnataka' },
  'hubli': { lat: 15.3647, lng: 75.1240, state: 'Karnataka' },

  // Tamil Nadu
  'chennai': { lat: 13.0827, lng: 80.2707, state: 'Tamil Nadu' },
  'madurai': { lat: 9.9252, lng: 78.1198, state: 'Tamil Nadu' },
  'coimbatore': { lat: 11.0168, lng: 76.9558, state: 'Tamil Nadu' },
  'tiruchirappalli': { lat: 10.7905, lng: 78.7047, state: 'Tamil Nadu' },
  'trichy': { lat: 10.7905, lng: 78.7047, state: 'Tamil Nadu' },
  'salem': { lat: 11.6643, lng: 78.1460, state: 'Tamil Nadu' },
  'tirunelveli': { lat: 8.7139, lng: 77.7567, state: 'Tamil Nadu' },

  // Telangana & Andhra
  'hyderabad': { lat: 17.3850, lng: 78.4867, state: 'Telangana' },
  'secunderabad': { lat: 17.4399, lng: 78.4983, state: 'Telangana' },
  'warangal': { lat: 17.9689, lng: 79.5941, state: 'Telangana' },
  'vijayawada': { lat: 16.5062, lng: 80.6480, state: 'Andhra Pradesh' },
  'visakhapatnam': { lat: 17.6868, lng: 83.2185, state: 'Andhra Pradesh' },
  'vizag': { lat: 17.6868, lng: 83.2185, state: 'Andhra Pradesh' },
  'tirupati': { lat: 13.6288, lng: 79.4192, state: 'Andhra Pradesh' },
  'guntur': { lat: 16.3067, lng: 80.4365, state: 'Andhra Pradesh' },

  // West Bengal
  'kolkata': { lat: 22.5726, lng: 88.3639, state: 'West Bengal' },
  'howrah': { lat: 22.5958, lng: 88.2636, state: 'West Bengal' },
  'durgapur': { lat: 23.5204, lng: 87.3119, state: 'West Bengal' },
  'siliguri': { lat: 26.7271, lng: 88.3953, state: 'West Bengal' },

  // Gujarat
  'ahmedabad': { lat: 23.0225, lng: 72.5714, state: 'Gujarat' },
  'surat': { lat: 21.1702, lng: 72.8311, state: 'Gujarat' },
  'vadodara': { lat: 22.3072, lng: 73.1812, state: 'Gujarat' },
  'rajkot': { lat: 22.3039, lng: 70.8022, state: 'Gujarat' },
  'bharuch': { lat: 21.7051, lng: 72.9959, state: 'Gujarat' },

  // Rajasthan
  'jaipur': { lat: 26.9124, lng: 75.7873, state: 'Rajasthan' },
  'jodhpur': { lat: 26.2389, lng: 73.0243, state: 'Rajasthan' },
  'udaipur': { lat: 24.5854, lng: 73.7125, state: 'Rajasthan' },
  'kota': { lat: 25.2138, lng: 75.8648, state: 'Rajasthan' },
  'ajmer': { lat: 26.4499, lng: 74.6399, state: 'Rajasthan' },
  'bikaner': { lat: 28.0229, lng: 73.3119, state: 'Rajasthan' },
  'alwar': { lat: 27.5669, lng: 76.6256, state: 'Rajasthan' },

  // Punjab & Haryana & Chandigarh
  'chandigarh': { lat: 30.7333, lng: 76.7794, state: 'Chandigarh' },
  'ludhiana': { lat: 30.9010, lng: 75.8573, state: 'Punjab' },
  'amritsar': { lat: 31.6340, lng: 74.8723, state: 'Punjab' },
  'jalandhar': { lat: 31.3260, lng: 75.5762, state: 'Punjab' },
  'patiala': { lat: 30.3398, lng: 76.3869, state: 'Punjab' },
  'bathinda': { lat: 30.2110, lng: 74.9455, state: 'Punjab' },
  'karnal': { lat: 29.6857, lng: 76.9905, state: 'Haryana' },
  'panipat': { lat: 29.3909, lng: 76.9635, state: 'Haryana' },
  'ambala': { lat: 30.3782, lng: 76.7767, state: 'Haryana' },
  'hisar': { lat: 29.1492, lng: 75.7217, state: 'Haryana' },

  // MP & Chhattisgarh
  'bhopal': { lat: 23.2599, lng: 77.4126, state: 'Madhya Pradesh' },
  'indore': { lat: 22.7196, lng: 75.8577, state: 'Madhya Pradesh' },
  'gwalior': { lat: 26.2183, lng: 78.1828, state: 'Madhya Pradesh' },
  'jabalpur': { lat: 23.1815, lng: 79.9864, state: 'Madhya Pradesh' },
  'raipur': { lat: 21.2514, lng: 81.6296, state: 'Chhattisgarh' },
  'bilaspur': { lat: 22.0797, lng: 82.1409, state: 'Chhattisgarh' },

  // Bihar & Jharkhand
  'patna': { lat: 25.5941, lng: 85.1376, state: 'Bihar' },
  'gaya': { lat: 24.7914, lng: 85.0002, state: 'Bihar' },
  'bhagalpur': { lat: 25.2425, lng: 86.9842, state: 'Bihar' },
  'muzaffarpur': { lat: 26.1209, lng: 85.3647, state: 'Bihar' },
  'ranchi': { lat: 23.3441, lng: 85.3096, state: 'Jharkhand' },
  'jamshedpur': { lat: 22.8046, lng: 86.2029, state: 'Jharkhand' },
  'dhanbad': { lat: 23.7957, lng: 86.4304, state: 'Jharkhand' },

  // Odisha
  'bhubaneswar': { lat: 20.2961, lng: 85.8245, state: 'Odisha' },
  'cuttack': { lat: 20.4625, lng: 85.8828, state: 'Odisha' },
  'rourkela': { lat: 22.2604, lng: 84.8536, state: 'Odisha' },

  // Assam & Northeast
  'guwahati': { lat: 26.1445, lng: 91.7362, state: 'Assam' },
  'dibrugarh': { lat: 27.4728, lng: 94.9120, state: 'Assam' },
  'shillong': { lat: 25.5788, lng: 91.8933, state: 'Meghalaya' },
  'imphal': { lat: 24.8170, lng: 93.9368, state: 'Manipur' },
  'agartala': { lat: 23.8315, lng: 91.2868, state: 'Tripura' },
  'aizawl': { lat: 23.7271, lng: 92.7176, state: 'Mizoram' },

  // Uttarakhand & Himachal & J&K
  'dehradun': { lat: 30.3165, lng: 78.0322, state: 'Uttarakhand' },
  'haridwar': { lat: 29.9457, lng: 78.1642, state: 'Uttarakhand' },
  'haldwani': { lat: 29.2183, lng: 79.5303, state: 'Uttarakhand' },
  'shimla': { lat: 31.1048, lng: 77.1734, state: 'Himachal Pradesh' },
  'manali': { lat: 32.2396, lng: 77.1887, state: 'Himachal Pradesh' },
  'kullu': { lat: 31.9578, lng: 77.1095, state: 'Himachal Pradesh' },
  'srinagar': { lat: 34.0837, lng: 74.7973, state: 'J&K' },
  'jammu': { lat: 32.7266, lng: 74.8570, state: 'J&K' },
  'leh': { lat: 34.1526, lng: 77.5770, state: 'Ladakh' },

  // Kerala
  'kochi': { lat: 9.9312, lng: 76.2673, state: 'Kerala' },
  'cochin': { lat: 9.9312, lng: 76.2673, state: 'Kerala' },
  'thiruvananthapuram': { lat: 8.5241, lng: 76.9366, state: 'Kerala' },
  'trivandrum': { lat: 8.5241, lng: 76.9366, state: 'Kerala' },
  'kozhikode': { lat: 11.2588, lng: 75.7804, state: 'Kerala' },
  'calicut': { lat: 11.2588, lng: 75.7804, state: 'Kerala' },
  'thrissur': { lat: 10.5276, lng: 76.2144, state: 'Kerala' },

  // Goa & misc
  'panaji': { lat: 15.4909, lng: 73.8278, state: 'Goa' },
  'vasco da gama': { lat: 15.3936, lng: 73.8238, state: 'Goa' },

  // Pondicherry
  'pondicherry': { lat: 11.9416, lng: 79.8083, state: 'Puducherry' },
  'puducherry': { lat: 11.9416, lng: 79.8083, state: 'Puducherry' },
};

// ============================================================
// 🔍 LOOKUP FUNCTION — city name se coordinates laata hai
// Pehle local table mein dekhta hai. Na mile to Nominatim (OSM)
// geocoding API se fetch karta hai (free, no key needed).
// ============================================================
export async function getCityCoordinates(cityName) {
  if (!cityName || typeof cityName !== 'string') return null;

  const key = cityName.trim().toLowerCase();

  // 1️⃣ Pehle local table mein dekho — fastest, no network
  if (INDIA_HUBS[key]) {
    return { lat: INDIA_HUBS[key].lat, lng: INDIA_HUBS[key].lng, city: cityName, source: 'local' };
  }

  // 2️⃣ Local mein nahi mila to Nominatim se fetch karo
  try {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(cityName + ', India')}&format=json&limit=1&countrycodes=in`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'PRADH-Desi-Fuel/1.0 (tracking map)' },
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data && data.length > 0) {
      return {
        lat: parseFloat(data[0].lat),
        lng: parseFloat(data[0].lon),
        city: cityName,
        source: 'nominatim',
      };
    }
  } catch (err) {
    console.warn('Geocoding failed for:', cityName, err);
  }

  return null;
}

// 🏭 Default source coordinates (warehouse) — fallback
export const WAREHOUSE_COORDS = { lat: WAREHOUSE.lat, lng: WAREHOUSE.lng, city: WAREHOUSE.city };