import axios from "axios";

/*
  Client HTTP centralizzato.
  Tutte le chiamate al backend passano da qui.
*/

export const api = axios.create({
  baseURL: "http://192.168.1.117:3000/api",
  headers: {
    "Content-Type": "application/json",
  },
});
