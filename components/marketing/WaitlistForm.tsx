'use client'

export function WaitlistForm() {
  return (
    <form className="mt-8 space-y-4 text-left" onSubmit={(e) => e.preventDefault()}>
      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">Work email</label>
        <input
          type="email"
          placeholder="you@company.com"
          className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">Company name</label>
        <input
          type="text"
          placeholder="Acme Inc."
          className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">Number of employees</label>
        <select className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
          <option value="">Select range</option>
          <option value="1-10">1–10</option>
          <option value="11-50">11–50</option>
          <option value="51-200">51–200</option>
          <option value="200+">200+</option>
        </select>
      </div>
      <button
        type="submit"
        className="w-full h-10 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
      >
        Join waitlist
      </button>
      <p className="text-xs text-stone-500 text-center">We'll email you when cards launch. No spam.</p>
    </form>
  )
}
