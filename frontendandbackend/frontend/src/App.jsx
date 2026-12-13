import {Routes, Route} from "react-router-dom"
import Home from "./pages/Home"
import Quotes from "./pages/Quotes"
function App() {
  return (
      <Routes>
        <Route path="/" element={<Home/>} />
        <Route path="/quotes" element={<Quotes/>} />
      </Routes>
  )
}

export default App