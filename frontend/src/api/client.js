// const API_BASE = "/api";

// export async function api(endpoint, options = {}) {
//   const userId = localStorage.getItem("user_id");

//   const isPost = options.method === "POST";
//   let url = `${API_BASE}${endpoint}`;

//   // For GET requests, append user_id as query param
//   if (!isPost && userId) {
//     const sep = url.includes("?") ? "&" : "?";
//     url += `${sep}user_id=${userId}`;
//   }

//   const fetchOptions = {
//     headers: { "Content-Type": "application/json" },
//     ...options,
//   };

//   // For POST requests, inject user_id into body
//   if (isPost && options.body) {
//     const body = typeof options.body === "string" ? JSON.parse(options.body) : options.body;
//     fetchOptions.body = JSON.stringify({ user_id: userId, ...body });
//   }

//   const res = await fetch(url, fetchOptions);
//   const data = await res.json();

//   if (!res.ok) {
//     throw new Error(data.error || `Request failed with status ${res.status}`);
//   }

//   return data;
// }

// // Convenience methods
// export const get = (endpoint) => api(endpoint);
// export const post = (endpoint, body) => api(endpoint, { method: "POST", body });


// src/api/client.js - Replace your entire file with this

// const API_BASE_URL = 'http://localhost:5000/api';

const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? '/api'  // For production (relative path)
  : 'http://localhost:5000/api';

// Helper to get current user_id
const getUserId = () => {
  return localStorage.getItem('user_id');
};

// Generic GET request with automatic user_id
export const get = async (endpoint, params = {}) => {
  const userId = getUserId();
  const queryParams = new URLSearchParams(params);
  
  // Automatically add user_id if it exists and not already provided
  if (userId && !queryParams.has('user_id')) {
    queryParams.append('user_id', userId);
  }
  
  const url = `${API_BASE_URL}${endpoint}${queryParams.toString() ? `?${queryParams}` : ''}`;
  const response = await fetch(url);
  
  if (!response.ok) {
    const error = await response.json();
   throw new Error(error.error || `Request failed with status ${response.status}`);

  }
  
  return response.json();
};

// Generic POST request with automatic user_id
export const post = async (endpoint, data = {}) => {
  const userId = getUserId();
  
  // Automatically add user_id to request body if it exists
  const requestData = { ...data };
  if (userId && !requestData.user_id) {
    requestData.user_id = userId;
  }
  
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestData),
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Request failed');
  }
  
  return response.json();
};

// Generic PUT request
export const put = async (endpoint, data = {}) => {
  const userId = getUserId();
  const requestData = { ...data };
  if (userId && !requestData.user_id) {
    requestData.user_id = userId;
  }
  
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestData),
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Request failed');
  }
  
  return response.json();
};

// Generic DELETE request
export const del = async (endpoint, params = {}) => {
  const userId = getUserId();
  const queryParams = new URLSearchParams(params);
  
  if (userId && !queryParams.has('user_id')) {
    queryParams.append('user_id', userId);
  }
  
  const url = `${API_BASE_URL}${endpoint}${queryParams.toString() ? `?${queryParams}` : ''}`;
  const response = await fetch(url, {
    method: 'DELETE',
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Request failed');
  }
  
  return response.json();
};