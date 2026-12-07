import {api} from './client.js'

export function login(email , password){
    return api.post("/auth/login", {email , password});
}

export function register(email , password , nom , prenom){
    return api.post("/auth/register", {email, password , nom , prenom});
}

export function me(){
    return api.get("/auth/me");
}
