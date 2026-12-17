import React, { useEffect, useState } from 'react'
import axios from "axios"

export default function Quotes() {
        useEffect(() => {
          axios.get("/api/quotes").then((response)=> setQuotes(response.data)).catch((err)=> {
            console.log(err)
          })
        }, []) 
        
    const [Quotes, setQuotes] = useState([])
  return (

    <div>
        <h1>Quotes : {Quotes.length}</h1>
        <div>
            {
                Quotes.map((quote, idx)=> {
                    return <div key={quote.id}>
                        <h1>{quote.title}</h1>
                        <h2>{quote.quote}</h2>
                    </div>
                })
            }
        </div>
    </div>
  )
}
