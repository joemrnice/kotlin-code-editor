import fs from "fs"
import path from "path"
import { exec } from "child_process"
import { fileURLToPath } from "url"
import { dirname } from "path"

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const runKotlin = (code) => {
  return new Promise((resolve, reject) => {
    const tempDir = path.join(__dirname, "..", "temp")
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true })
    }

    const timestamp = Date.now()
    const ktFilename = `Main${timestamp}.kt`
    const jarFilename = `Main${timestamp}.jar`

    const ktFilePath = path.join(tempDir, ktFilename)
    const jarFilePath = path.join(tempDir, jarFilename)

    try {
      fs.writeFileSync(ktFilePath, code)
    } catch (err) {
      return reject(err)
    }

    // Compile Kotlin code
    const compileCommand = `kotlinc "${ktFilePath}" -include-runtime -d "${jarFilePath}"`

    exec(compileCommand, (compileErr, _, compileStderr) => {
      if (compileErr || compileStderr) {
        cleanup()
        return resolve({output: "Compilation Error:\n" + (compileStderr || compileErr.message)})
      }

      // Run compiled JAR
      const runCommand = `java -jar "${jarFilePath}"`
      exec(runCommand, { timeout: 10000 }, (runErr, stdout, stderr) => {
        cleanup()

        if (runErr || stderr) {
          return resolve({
            output: "Runtime Error:\n" + (stderr || runErr.message)
          })
        }
        resolve({output: stdout})
      })
    })

    //Cleanup temporary files
    const cleanup = () => {
      try {
        if (fs.existsSync(ktFilePath)) {
           fs.unlinkSync(ktFilePath)
        }

        if (fs.existsSync(jarFilePath)) {
          fs.unlinkSync(jarFilePath)
        }
      } catch (err) {
        console.error("Failed to cleanup file:\n", err.message)
      }
    }
  })
}

export default runKotlin