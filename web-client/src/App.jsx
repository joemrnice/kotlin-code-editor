import { Routes, Route } from "react-router-dom"
import KotlinEditor from "./pages/KotlinEditor"

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<KotlinEditor />} />
    </Routes>
  )
}