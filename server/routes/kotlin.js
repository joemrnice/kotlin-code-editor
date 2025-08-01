import { Router } from "express"
import runKotlin from "../utils/runKotlin.js"

const router = Router()

router.post("/run-kotlin", async (req, res) => {
  const { code } = req.body

  if (!code || typeof code !== "string" || code.length > 10000) {
    return res.status(400).json({ output: "Invalid or too large code input" })
  }

  try {
    const result = await runKotlin(code)
    res.json(result)
  } catch (err) {
    res.status(500).json({ output: "Server Error:\n" + err.message })
  }
})

export default router