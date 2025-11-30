import { Route, Routes } from 'react-router-dom'
import Home from './Components/pages/Home'
import Details from './Components/Details/Details'

const App = () => {
  return (
   <>
   <Routes>
    <Route  path='/' element={<Home/>}/>
    <Route  path='/details' element={<Details/>}/>
   </Routes>
   </>
  )
}

export default App