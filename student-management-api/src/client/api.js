const BASE="/api";
export function getToken(){return localStorage.getItem("student_token");}
export async function api(path,options={}){
 const headers={"Content-Type":"application/json",...(options.headers||{})};
 if(getToken())headers.Authorization=`Bearer ${getToken()}`;
 const response=await fetch(`${BASE}${path}`,{...options,headers});
 if(response.status===204)return null;
 const data=await response.json().catch(()=>({message:"Unexpected server response"}));
 if(!response.ok)throw new Error(data.message||"Request failed");
 return data;
}
