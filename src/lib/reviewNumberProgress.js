import {createContext,useContext} from "react";
export const ReviewNumberProgress=createContext(null);
export function useReviewNumberProgress(){
 const ctx=useContext(ReviewNumberProgress);
 return ctx??{take:(_i,_value,next)=>next(),finish:next=>next()};
}
