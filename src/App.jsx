import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const [coeffs, setCoeffs] = useState('')
  const [fnTerm, setFnTerm] = useState('')
  const [outputHtml, setOutputHtml] = useState('')
  const [hasAnswered, setHasAnswered] = useState(false)
  const [exampleIndex, setExampleIndex] = useState(0)

  const examples = [
    { label: 'Fibonacci (c1=1, c2=1, f(n)=0)', coeffs: '1, 1', fn: '0' },
    { label: 'Arithmetic step (c1=1, c2=0, f(n)=1)', coeffs: '1', fn: '1' },
    { label: 'Quadratic forcing (c1=1, c2=1, f(n)=n^2)', coeffs: '1, 1', fn: 'n^2' },
    { label: 'Exponential forcing (c1=1, c2=1, f(n)=2^n)', coeffs: '1, 1', fn: '2^n' },
  ]

  function displayOutput(title, contentHTML, type = 'success') {
    let bgColor, borderColor, titleColor
    switch (type) {
      case 'error':
        bgColor = 'bg-red-100'
        borderColor = 'border-red-400'
        titleColor = 'text-red-700'
        break
      case 'warning':
        bgColor = 'bg-yellow-100'
        borderColor = 'border-yellow-400'
        titleColor = 'text-yellow-700'
        break
      case 'success':
      default:
        bgColor = 'bg-green-100'
        borderColor = 'border-green-400'
        titleColor = 'text-green-700'
    }

    contentHTML = contentHTML.replace(/&alpha;/g, 'α')

    const html = `
      <div class="w-full p-4 rounded-lg border ${borderColor} ${bgColor} text-left">
        <h3 class="text-lg font-bold ${titleColor} mb-2">${title}</h3>
        <div class="text-gray-900 space-y-4">${contentHTML}</div>
      </div>
    `
    setOutputHtml(html)
    setHasAnswered(true)
  }

  function renderSteps(cfSteps, piSteps) {
    let stepsHtml = ''
    const formatStep = (step) => {
      let formatted = step.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      formatted = formatted.replace(/\\implies/g, ' &rArr; ')
      return `<p class="text-gray-700 leading-relaxed">${formatted}</p>`
    }
    stepsHtml += '<h4 class="text-lg font-semibold text-indigo-700 mt-6 mb-2 border-b pb-1">Complementary Function (CF) Steps</h4>'
    cfSteps.forEach((step) => {
      stepsHtml += `<div class="mb-3">${formatStep(step)}</div>`
    })
    stepsHtml += '<h4 class="text-lg font-semibold text-indigo-700 mt-6 mb-2 border-b pb-1">Particular Integral (PI) Steps</h4>'
    piSteps.forEach((step) => {
      stepsHtml += `<div class="mb-3">${formatStep(step)}</div>`
    })
    return stepsHtml
  }

  function solveQuadraticCF(c1, c2) {
    const c1_float = parseFloat(c1)
    const c2_float = parseFloat(c2)
    const steps = []

    steps.push(`**1. Characteristic Equation:** Set up the equation: $r^2 - c_1r - c_2 = 0$.`)
    steps.push(`$$r^2 - ${c1_float}r - ${c2_float} = 0$$`)

    const discriminant = c1_float * c1_float + 4 * c2_float

    steps.push(`**2. Discriminant ($\\Delta$):** Calculate $\\Delta = c_1^2 + 4c_2$.`)
    steps.push(`$$\\Delta = (${c1_float})^2 + 4(${c2_float}) = ${discriminant.toFixed(4)}$$`)

    let form = ''
    let roots = []
    let PIConflictMap = {}

    if (discriminant > 1e-9) {
      const sqrtD = Math.sqrt(discriminant)
      const r1 = (c1_float + sqrtD) / 2
      const r2 = (c1_float - sqrtD) / 2
      PIConflictMap[r1] = 1
      PIConflictMap[r2] = 1
      roots = [{ value: r1.toFixed(4), type: 'real' }, { value: r2.toFixed(4), type: 'real' }]
      form = `\\alpha_1(${r1.toFixed(4)})^n + \\alpha_2(${r2.toFixed(4)})^n`
      steps.push(`**3. Case $\\Delta > 0$ (Distinct Real Roots):** Roots are $r_{1,2} = \\frac{c_1 \\pm \\sqrt{\\Delta}}{2}$.`)
      steps.push(`$$r_{1,2} = \\frac{${c1_float} \\pm \\sqrt{${discriminant.toFixed(4)}}}{2} \\implies r_1 = ${r1.toFixed(4)}, r_2 = ${r2.toFixed(4)}$$`)
      steps.push(`**4. Complementary Function (CF):** $A_n^{(h)} = \\alpha_1 (r_1)^n + \\alpha_2 (r_2)^n$.`)
    } else if (Math.abs(discriminant) < 1e-9) {
      const r = c1_float / 2
      PIConflictMap[r] = 2
      roots = [{ value: r.toFixed(4), type: 'repeated', mult: 2 }]
      form = `(\\alpha_1 + \\alpha_2 n)(${r.toFixed(4)})^n`
      steps.push(`**3. Case $\\Delta \\approx 0$ (Repeated Real Root):** The single root is $r = \\frac{c_1}{2}$.`)
      steps.push(`$$r = \\frac{${c1_float}}{2} = ${r.toFixed(4)}$$`)
      steps.push(`**4. Complementary Function (CF):** $A_n^{(h)} = (\\alpha_1 + \\alpha_2 n) (r)^n$.`)
    } else {
      const negativeD = -discriminant
      const imag = Math.sqrt(negativeD) / 2
      const real = c1_float / 2
      const rho = Math.sqrt(real * real + imag * imag)
      const theta = Math.atan2(imag, real)
      const theta_deg = (theta * 180 / Math.PI).toFixed(2)
      PIConflictMap[rho] = 1
      roots = [{ value: `${real.toFixed(4)} ± i${imag.toFixed(4)}`, type: 'complex', rho: rho, theta: theta }]
      form = `(${rho.toFixed(4)})^n [\\alpha_1 \\cos(n(${theta_deg}^\\circ)) + \\alpha_2 \\sin(n(${theta_deg}^\\circ))]`
      steps.push(`**3. Case $\\Delta < 0$ (Complex Roots):** Roots are $r_{1,2} = \\rho (\\cos \\theta \\pm i \\sin \\theta)$.`)
      steps.push(`**Magnitude ($\\rho$):** $\\rho = \\sqrt{(\\frac{c_1}{2})^2 + (\\frac{\\sqrt{-\\Delta}}{2})^2} = ${rho.toFixed(4)}$`)
      steps.push(`**Angle ($\\theta$):** $\\theta = \\arctan(\\frac{\\Im(r)}{\\Re(r)}) = ${theta_deg}^{\\circ}$`)
      steps.push(`**4. Complementary Function (CF):** $A_n^{(h)} = \\rho^n [\\alpha_1 \\cos(n\\theta) + \\alpha_2 \\sin(n\\theta)]$.`)
    }

    const isConflict = (fn_type, b = null) => {
      if (fn_type === 'constant' || fn_type === 'polynomial') {
        for (const r in PIConflictMap) {
          if (Math.abs(parseFloat(r) - 1) < 1e-9) {
            return PIConflictMap[r]
          }
        }
        return 0
      }
      if (fn_type === 'exponential' && b !== null) {
        for (const r in PIConflictMap) {
          if (Math.abs(parseFloat(r) - b) < 1e-9) {
            return PIConflictMap[r]
          }
        }
        if (roots.some(r => r.type === 'complex' && Math.abs(r.rho - b) < 1e-9)) {
          return 1
        }
        return 0
      }
      return 0
    }

    return { form, roots, degree: 2, isConflict, steps }
  }

  function solvePI(fn_text, cf_info, c1, c2, k) {
    const trimmedFn = fn_text.trim()
    if (trimmedFn === '0' || trimmedFn.toLowerCase() === 'none') {
      return { PI_guess: '0', solved_PI: '0', type: 'success', PI_type: 'none', steps: ['The non-homogeneous term $f(n)=0$, so the Particular Integral (PI) is $A_n^{(p)} = 0$.'] }
    }

    let solved_PI = ''
    let PI_type = 'unknown'
    let c = 0
    let b = 0
    let PI_guess = ''
    let type = 'success'
    const steps = []

    const c1_float = parseFloat(c1)
    const c2_float = parseFloat(c2) || 0

    if (trimmedFn.toLowerCase().includes('log')) {
      PI_type = 'logarithmic'
      PI_guess = 'N/A (Log)'
      steps.push(`**1. Initial Check:** $f(n) = \\log n$ is not a form for which the **Method of Undetermined Coefficients** guarantees an exact closed-form Particular Integral (PI).`)
      steps.push(`**2. Reason for Failure:** Terms like $\\log(n-1)$ and $\\log(n-2)$ do not combine to form a simple constant multiple of $\\log n$ in the recurrence. This method is insufficient.`)
      solved_PI = `
        <div class="p-4 bg-red-100 rounded-lg border-2 border-red-400">
          <h4 class="text-lg font-bold text-red-800 flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 mr-2 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.503-1.66 1.732-2.998L13.732 4.302c-.771-1.338-2.693-1.338-3.464 0L3.33 16.002c-.77 1.338.192 2.998 1.732 2.998z" />
            </svg>
            Method Limitation (Logarithmic Term)
          </h4>
          <p class="text-base mt-2 text-red-700">
            The **Method of Undetermined Coefficients** used by this calculator cannot find an **exact closed-form solution** for $f(n) = \\log n$.
          </p>
          <ul class="list-disc list-inside text-sm text-red-600 mt-2 space-y-1">
            <li>Terms like $\\log(n-1)$ and $\\log(n-2)$ do not combine to form a simple constant multiple of $\\log n$.</li>
            <li>These relations often require **Generating Functions** or techniques for **Asymptotic Analysis** (like the Master Theorem).</li>
          </ul>
          <p class="text-sm mt-3 font-semibold text-red-700">
            **Recommendation:** If you are seeking the Big-O complexity, look for $O(\\log n)$, $O(n \\log n)$, or similar bounds, as the exact PI is usually complex.
          </p>
        </div>
      `
      type = 'error'
      return { PI_guess, solved_PI, type, PI_type, steps }
    }

    if (!isNaN(parseFloat(trimmedFn)) && isFinite(trimmedFn)) {
      PI_type = 'constant'
      c = parseFloat(trimmedFn)
      steps.push(`**1. Initial PI Guess:** Since $f(n) = ${c}$ (a constant), the initial guess for the PI is $A_n^{(p)} = P$.`)
      const m = cf_info.isConflict(PI_type)
      steps.push(`**2. Conflict Check:** Check if $r=1$ (the root associated with constant $f(n)$) is a root of the homogeneous equation. Multiplicity $m = ${m}$.`)
      PI_guess = m > 0 ? `P n^{${m}}` : `P`
      if (m === 0) {
        steps.push(`**3. No Conflict ($m=0$):** Use the guess $A_n^{(p)} = P$. Substitute into the recurrence: $P = c_1 P + c_2 P + c$.`)
        steps.push(`**4. Solve for P:** $P (1 - c_1 - c_2) = c$.`)
        const denominator = 1 - c1_float - c2_float
        if (Math.abs(denominator) < 1e-9) {
          type = 'error'
          solved_PI = `Denominator is zero ($1 - c_1 - c_2 \\approx 0$). This means $r=1$ is a root ($m=1$), so the guess must be adjusted.`
          steps.push(`**4. Coefficient Failure:** Denominator is zero. This indicates a conflict ($m \\ge 1$), but the initial conflict check failed. The PI guess must be $P n^{1}$.`)
        } else {
          solved_PI = (c / denominator).toFixed(4)
          steps.push(`$$P = \\frac{${c}}{1 - ${c1_float} - ${c2_float}} = ${solved_PI}$$`)
        }
      } else {
        type = 'error'
        solved_PI = `Root r=1 has multiplicity ${m}$. PI=${PI_guess}. Solution is too complex to calculate P.`
        steps.push(`**3. Conflict ($m \\ge 1$):** Guess modified to $A_n^{(p)} = P n^{${m}}$. Direct coefficient calculation is too complex for this solver.`)
      }
    } else if (trimmedFn.match(/^(\d+(\.\d+)?)?\^n$/)) {
      PI_type = 'exponential'
      b = parseFloat(trimmedFn.match(/^(\d+(\.\d+)?)?\^n$/)[1])
      steps.push(`**1. Initial PI Guess:** Since $f(n) = ${b}^n$, the initial guess for the PI is $A_n^{(p)} = P (${b})^n$.`)
      const m = cf_info.isConflict(PI_type, b)
      steps.push(`**2. Conflict Check:** Check if $r=${b}$ is a root of the homogeneous equation. Multiplicity $m = ${m}$.`)
      PI_guess = m > 0 ? `P n^{${m}}(${b})^n` : `P(${b})^n`
      if (m === 0) {
        steps.push(`**3. No Conflict ($m=0$):** Use the guess $A_n^{(p)} = P ({b})^n$. Substitute and solve for $P$.`)
        steps.push(`**4. Solve for P:** $P = \\frac{b^2}{b^2 - c_1 b - c_2}$.`)
        const numerator = b * b
        const denominator = b * b - c1_float * b - c2_float
        if (Math.abs(denominator) < 1e-9) {
          type = 'error'
          solved_PI = `Denominator is zero. This means $r=${b}$ is a root and the guess must be adjusted.`
          steps.push(`**4. Coefficient Failure:** Denominator is zero. The PI guess must be adjusted (e.g., $P n ({b})^n$).`)
        } else {
          solved_PI = `(${(numerator / denominator).toFixed(4)})(${b})^n`
          steps.push(`$$P = \\frac{${numerator}}{${denominator.toFixed(4)}} = ${(numerator / denominator).toFixed(4)}$$`)
        }
      } else {
        type = 'error'
        solved_PI = `Base b=${b} is a root with multiplicity ${m}$. PI=${PI_guess}. Solution is too complex to calculate P.`
        steps.push(`**3. Conflict ($m \\ge 1$):** Guess modified to $A_n^{(p)} = P n^{${m}} (${b})^n$. Direct coefficient calculation is too complex for this solver.`)
      }
    } else if (trimmedFn.toLowerCase() === 'n' || trimmedFn.toLowerCase() === 'n^2') {
      PI_type = 'polynomial'
      const polyDegree = trimmedFn.toLowerCase() === 'n' ? 1 : 2
      let baseGuess = polyDegree === 1 ? `P n + Q` : `A n^2 + B n + C`
      steps.push(`**1. Initial PI Guess:** Since $f(n) = n^{${polyDegree}}$, the initial guess for the PI is $A_n^{(p)} = ${baseGuess}$.`)
      const m = cf_info.isConflict('constant')
      steps.push(`**2. Conflict Check:** Check if $r=1$ is a root (associated with polynomial $f(n)$). Multiplicity $m = ${m}$.`)
      let nTerm = m === 1 ? `n` : (m === 2 ? `n^2` : ``)
      PI_guess = `${nTerm}${nTerm ? '(' : ''}${baseGuess}${nTerm ? ')' : ''}`
      if (m > 0) {
        type = 'error'
        solved_PI = `Root r=1 has multiplicity ${m}$. PI guess is multiplied by $n^{m}$: ${PI_guess}. Coefficients are too complex for direct calculation in this solver.`
        steps.push(`**3. Conflict ($m \\ge 1$):** Guess modified to $A_n^{(p)} = n^{${m}} (${baseGuess})$. Direct coefficient calculation is too complex for this solver.`)
      } else {
        steps.push(`**3. No Conflict ($m=0$):** Use the guess $A_n^{(p)} = ${baseGuess}$. Substitute into the recurrence and solve the resulting system of equations.`)
        const D = 1 - c1_float - c2_float
        if (Math.abs(D) < 1e-9) {
          type = 'error'
          solved_PI = `Denominator $1 - c_1 - c_2 \\approx 0$. This indicates a conflict with root $r=1$ ($m=1$).`
          steps.push(`**4. Coefficient Failure:** Denominator is zero. This indicates a conflict ($m=1$), but the initial conflict check failed. The PI guess must be adjusted.`)
        } else {
          if (polyDegree === 1) {
            const P = 1 / D
            const Q = P * (-c1_float - 2 * c2_float) / D
            solved_PI = `(${P.toFixed(4)})n + (${Q.toFixed(4)})`
            steps.push(`**4. Solve for P and Q:**`)
            steps.push(`$$P = \\frac{1}{1 - c_1 - c_2} = \\frac{1}{${D.toFixed(4)}} = ${P.toFixed(4)}$$`)
            steps.push(`$$Q = \\frac{P (-c_1 - 2c_2)}{1 - c_1 - c_2} = ${Q.toFixed(4)}$$`)
          } else {
            const A_coeff = 1 / D
            const B_numerator = -A_coeff * (2 * c1_float + 4 * c2_float)
            const B_coeff = B_numerator / D
            const C_numerator = A_coeff * (c1_float + 4 * c2_float) - B_coeff * (c1_float + 2 * c2_float)
            const C_coeff = C_numerator / D
            solved_PI = `(${A_coeff.toFixed(4)})n^2 + (${B_coeff.toFixed(4)})n + (${C_coeff.toFixed(4)})`
            steps.push(`**4. Solve for A, B, and C:** (Solving a system of equations by equating coefficients)`)
            steps.push(`$$A = ${A_coeff.toFixed(4)}, B = ${B_coeff.toFixed(4)}, C = ${C_coeff.toFixed(4)}$$`)
          }
        }
      }
    } else {
      PI_guess = 'Unknown/Unsupported f(n) form. Must be C, n, n^2, or b^n.'
      solved_PI = 'N/A'
      type = 'warning'
      steps.push(`**1. Unsupported Form:** The input $f(n) = ${trimmedFn}$ does not match a supported form (Constant, Polynomial, Exponential). PI cannot be calculated.`)
    }

    return { PI_guess, solved_PI, type, PI_type, steps }
  }

  function handleSolve() {
    const coeffsInput = coeffs.split(',').map(s => s.trim()).filter(s => s.length > 0 && !isNaN(parseFloat(s)))
    const fnInput = fnTerm
    if (coeffsInput.length === 0) {
      displayOutput('Input Error', 'Please enter at least one coefficient ($c_1$) for the homogeneous part.', 'error')
      return
    }
    const k = coeffsInput.length
    const c1 = coeffsInput[0]
    const c2 = coeffsInput[1] || 0
    let cfResult
    if (k > 2) {
      displayOutput('Input Error', `This solver supports only Degree 1 or Degree 2 recurrence relations. You entered ${k} coefficients.`, 'error')
      return
    }
    if (k === 1) {
      const r = parseFloat(c1)
      const steps = []
      steps.push(`**1. Characteristic Equation:** Set up the equation: $r - c_1 = 0$.`)
      steps.push(`$$r - ${r} = 0$$`)
      steps.push(`**2. Root:** Solve for $r$.`)
      steps.push(`$$r = ${r.toFixed(4)}$$`)
      steps.push(`**3. Complementary Function (CF):** $A_n^{(h)} = \\alpha_1 (r)^n$.`)
      cfResult = {
        form: `\\alpha_1(${r.toFixed(4)})^n`,
        roots: [{ value: r.toFixed(4), type: 'real' }],
        degree: 1,
        isConflict: (fn_type, b = null) => {
          if ((fn_type === 'constant' || fn_type === 'polynomial') && Math.abs(r - 1) < 1e-9) return 1
          if (fn_type === 'exponential' && b !== null && Math.abs(r - b) < 1e-9) return 1
          return 0
        },
        steps: steps,
      }
    } else if (k === 2) {
      cfResult = solveQuadraticCF(c1, c2)
    }

    const piResult = solvePI(fnInput, cfResult, c1, c2, k)
    let overallType = 'success'
    if (piResult.type === 'error') overallType = 'error'
    if (piResult.type === 'warning') overallType = 'warning'

    let cfHtml = `
      <div class="p-3 bg-green-50 rounded-lg border border-green-200">
        <h3 class="text-base font-bold text-green-800 mb-2">Homogeneous Solution (CF)</h3>
        <p class="text-sm mb-1">Degree ($k$): <span class="font-bold">${k}</span></p>
        <p class="text-sm mb-1">Characteristic Equation:
          <span class="font-mono bg-green-200 px-2 py-0.5 rounded">
            ${k === 1 ? `r - ${c1} = 0` : `r^2 - ${c1}r - ${c2} = 0`}
          </span>
        </p>
        <p class="text-sm mb-1">Roots ($r$): <span class="font-mono text-green-700">${cfResult.roots.map(r => r.value).join(', ').replace(/\±/g, '&plusmn;')}</span></p>
        <p class="text-base font-bold mt-2">CF Form ($A_n^{(h)}$):</p>
        <p class="text-base font-mono bg-green-300 p-2 rounded-lg break-words">${cfResult.form.replace(/\\alpha/g, 'α')}</p>
      </div>
    `

    let piContent
    if (piResult.PI_type === 'logarithmic') {
      piContent = piResult.solved_PI
    } else {
      piContent = `
        <div class="p-3 ${overallType === 'error' ? 'bg-red-50 border-red-200' : 'bg-yellow-50 border-yellow-200'} rounded-lg border">
          <h3 class="text-base font-bold ${overallType === 'error' ? 'text-red-800' : 'text-yellow-800'} mb-2">Particular Integral (PI)</h3>
          <p class="text-sm mb-1">$f(n)$ Term: <span class="font-mono ${overallType === 'error' ? 'bg-red-200' : 'bg-yellow-200'} px-2 py-0.5 rounded">${fnInput}</span></p>
          <p class="text-sm mb-1">Initial PI Guess: <span class="font-mono ${overallType === 'error' ? 'text-red-700' : 'text-yellow-700'}">${piResult.PI_guess.replace(/\\alpha/g, 'α')}</span></p>
          <p class="text-sm font-bold mt-2">PI Solution ($A_n^{(p)}$):</p>
          <p class="text-base font-mono ${overallType === 'error' ? 'bg-red-300' : 'bg-yellow-300'} p-2 rounded-lg break-words">${piResult.solved_PI.replace(/\\alpha/g, 'α')}</p>
        </div>
      `
    }

    let finalA_n
    let piPart = piResult.solved_PI
    let cfPart = cfResult.form.replace(/\\alpha/g, 'α')
    if (piResult.type === 'error' && piResult.PI_type === 'logarithmic') {
      finalA_n = `<span class="font-mono">${cfPart}</span> + <span class="text-red-600 font-bold">[PI not solvable for $\\log n$]</span>`
    } else if (piResult.type === 'error' && piResult.PI_type !== 'logarithmic') {
      finalA_n = `<span class="font-mono">${cfPart}</span> + <span class="text-red-600 font-bold">[PI cannot be fully determined/calculated]</span>`
    } else if (piPart === '0') {
      finalA_n = `<span class="font-mono">${cfPart}</span>`
    } else {
      finalA_n = `<span class="font-mono">${cfPart}</span> + <span class="font-mono">${piResult.solved_PI.replace(/\\alpha/g, 'α')}</span>`
    }

    const stepsSection = renderSteps(cfResult.steps || [], piResult.steps || [])
    let finalHtml = `
      ${cfHtml}
      ${piContent}
      <div class="p-4 bg-indigo-100 rounded-lg border-2 border-indigo-400 mt-4">
        <h2 class="text-lg font-extrabold text-indigo-800">Complete Solution: $A_n$ = CF + PI</h2>
        <div class="mt-2 text-xl break-words">
          <p class="font-bold">A<span class="sub">n</span> = ${finalA_n}</p>
        </div>
      </div>
      <div class="mt-8 pt-4 border-t border-gray-300">
        <h2 class="text-xl font-semibold text-gray-800 mb-4">3. Step-by-Step Breakdown</h2>
        <div class="bg-gray-50 p-4 rounded-lg">
          ${stepsSection}
        </div>
      </div>
    `
    displayOutput(`Recurrence Solution (Degree ${k})`, finalHtml, overallType)
  }

  // Removed auto-solve on mount to keep the page clean by default

  // Process MathJax on static content and output
  useEffect(() => {
    if (window.MathJax) {
      const processMathJax = () => {
        try {
          window.MathJax.typesetPromise().catch((err) => console.error('MathJax Typeset Error:', err))
        } catch (e) {
          console.error('MathJax processing error:', e)
        }
      }
      // Small delay to ensure DOM is ready
      const timer = setTimeout(processMathJax, 100)
      return () => clearTimeout(timer)
    }
  }, [outputHtml, coeffs, fnTerm])

  return (
    <div className="p-6 md:p-10 min-h-screen flex items-start justify-center">
      <div className="container w-full max-w-[980px] rounded-2xl p-6 md:p-10 backdrop-blur-xl bg-white/70 border border-white/40 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.2)]">
        <header className="mb-8 tex2jax_process">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-black to-stone-700"></div>
            <h1 className="text-3xl font-semibold tracking-[-0.02em] text-stone-900">Recurrence Solver</h1>
          </div>
          <p className="text-stone-600 mt-2">Exact closed-form solver for linear recurrences up to degree 2. Write <span className="font-mono">$f(n)$</span> as constant, <span className="font-mono">n</span>, <span className="font-mono">n^2</span> or <span className="font-mono">b^n</span>.</p>
          <p className="text-stone-500 mt-1">Solves {'$a_n = c_1 a_{n-1} + c_2 a_{n-2} + f(n)$'} exactly (Degree {'$k \\le 2$'}).</p>
        </header>

        <div className="space-y-6 mb-8 p-5 rounded-2xl bg-white/60 border border-white/50 shadow-sm">
          <h2 className="text-xl font-semibold text-stone-900">1. Define the recurrence</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label htmlFor="coeffs" className="block text-sm font-medium text-stone-700 mb-1 tex2jax_process">
                Homogeneous Coefficients ($c_1$, $c_2$)
                <span className="text-xs text-stone-500 block">Comma-separated. Max 2 coefficients.</span>
              </label>
              <input
                id="coeffs"
                type="text"
                value={coeffs}
                onChange={(e) => setCoeffs(e.target.value)}
                placeholder="e.g., 1, 1 (Fibonacci) or 2 (Tower of Hanoi)"
                className="math-input w-full p-3 rounded-xl border border-stone-300/70 bg-white/70 shadow-sm font-mono transition focus:ring-2 focus:ring-black/10 focus:border-black/10"
              />
            </div>
      <div>
              <label htmlFor="fn_term" className="block text-sm font-medium text-stone-700 mb-1 tex2jax_process">
                Non-Homogeneous Term $f(n)$
                <span className="text-xs text-stone-500 block">Supported: <span className="font-semibold">constant</span>, <span className="font-semibold">n</span>, <span className="font-semibold">n^2</span>, <span className="font-semibold">b^n</span></span>
              </label>
              <input
                id="fn_term"
                type="text"
                value={fnTerm}
                onChange={(e) => setFnTerm(e.target.value)}
                placeholder="e.g., 1 or 2^n. Use 0 for homogeneous."
                className="math-input w-full p-3 rounded-xl border border-stone-300/70 bg-white/70 shadow-sm font-mono transition focus:ring-2 focus:ring-black/10 focus:border-black/10"
              />
            </div>
          </div>
      </div>

        <button
          onClick={handleSolve}
          className="group w-full select-none bg-gradient-to-b from-stone-900 to-black text-white font-semibold py-3 px-4 rounded-2xl shadow-[0_8px_20px_rgba(0,0,0,0.25)] transition transform active:translate-y-[1px] hover:shadow-[0_12px_28px_rgba(0,0,0,0.3)] tex2jax_process"
        >
          <span className="inline-flex items-center gap-2">
            Solve ($A_n$ = CF + PI)
            <svg className="h-5 w-5 opacity-80 transition group-hover:translate-x-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
          </span>
        </button>

        {hasAnswered && (
          <div className="mt-10">
            <h2 className="text-xl font-semibold text-stone-900 mb-4 tex2jax_process">2. Full solution ($A_n$)</h2>
            <div id="output" className="solution-box p-6 rounded-2xl border border-white/60 bg-white/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_8px_24px_rgba(0,0,0,0.08)] transition">
              {outputHtml ? (
                <div className="opacity-100 transition-opacity" dangerouslySetInnerHTML={{ __html: outputHtml }} />
              ) : null}
            </div>
          </div>
        )}

        {hasAnswered && (
          <div className="mt-6 flex items-center justify-between gap-3">
            <div className="text-sm text-stone-500">Try another example</div>
            <button
              onClick={() => {
                const next = (exampleIndex + 1) % examples.length
                setExampleIndex(next)
                setCoeffs(examples[next].coeffs)
                setFnTerm(examples[next].fn)
                setHasAnswered(false)
                setTimeout(() => handleSolve(), 10)
              }}
              className="group inline-flex items-center gap-2 rounded-xl px-4 py-2 bg-white/80 border border-white/60 shadow-sm hover:bg-white transition"
              aria-label="Next example"
            >
              Next
              <svg className="h-4 w-4 opacity-80 transition group-hover:translate-x-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default App
