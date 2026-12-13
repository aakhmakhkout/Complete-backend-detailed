import React from 'react'
import {Link} from "react-router-dom"
export default function Home() {
  return (
   <div>
    <h1>Home Page</h1>

    <div>
        <Link to="/quotes">Quotes</Link>
    </div>
   </div>
  )
}
