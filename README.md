# Holidaze

Holidaze is a front-end accommodation booking website created for Project Exam 2. The application uses the Noroff Holidaze API v2 and allows visitors to browse venues, customers to make bookings, and venue managers to manage their listings.

The project is built with React, TypeScript and Tailwind CSS.

## Features

- Register as a customer or venue manager with a `@stud.noroff.no` email address.
- Log in and log out with a saved browser session.
- Browse venues from the Noroff API.
- Search venues by name or location and filter by guest capacity.
- Load more venue listings.
- View an individual venue page with images, location, amenities, capacity and price.
- View booked and available dates in an interactive calendar.
- Make a booking with check-in, check-out and guest validation.
- View upcoming and past bookings.
- Update a profile avatar.
- Create, edit and delete venues as a venue manager.
- View bookings connected to a managed venue.
- Show loading, empty, success and error states.
- Responsive layouts for desktop and mobile screens.

## Built With

- React 19
- TypeScript
- React Router
- Tailwind CSS 4
- Vite
- Vitest
- Hugeicons
- Noroff Holidaze API v2

## Pages

- `/` - Venue listing and search page
- `/venues/:id` - Venue details, availability calendar and booking form
- `/login` - Login page
- `/register` - Registration page
- `/bookings` - Customer bookings
- `/profile` - Profile and avatar settings
- `/manager/venues` - Venue manager listings
- `/manager/venues/new` - Create venue
- `/manager/venues/:id/edit` - Edit venue
- `/manager/venues/:id/bookings` - Bookings for a managed venue

## Project Structure

```text
src/
  components/
    layout/       Header, footer and page layout
    ui/           Reusable buttons, inputs, modal and loader
    venue/        Shared create and edit venue form
  config/         API configuration
  context/        Authentication state and session handling
  pages/          Route pages
  services/       API requests for auth, venues, profiles and bookings
  types/          TypeScript types for API data
  utils/          Booking and form validation helpers
```

## Getting Started

Clone the repository and install the dependencies:

```bash
git clone https://github.com/ell10tt/project-exam-2.git
cd project-exam-2
npm install
```

Create a `.env` file in the project root:

```env
VITE_NOROFF_API_KEY=your-api-key
```

The app uses `https://v2.api.noroff.dev` by default.

```env
VITE_NOROFF_API_URL=https://v2.api.noroff.dev
```

Start the development server:

```bash
npm run dev
```

Create a production build:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## Scripts

```bash
npm run dev
npm run build
npm run preview
npm run test
npm run typecheck
npm run lint
npm run format
npm run format:check
```

## API

This project uses the Noroff Holidaze API v2 for:

- Authentication and registration
- Venue listings and venue details
- Profiles and avatar updates
- Customer bookings
- Venue manager listings and booking information

The API key is read from `VITE_NOROFF_API_KEY`. 

The token is saved after login and sent with protected requests.

## Testing

The project includes tests for real helper and API scenarios:

- Booking night calculation
- Booked-date conflicts, including checkout-day availability
- Venue form validation
- Successful `204 No Content` API responses after deletion

Run all tests with:

```bash
npm run test
```

```bash
npm run typecheck
npm run lint
npm run build
```

## AI Usage

AI tools were mainly used for planning, debugging assistance, deployment troubleshooting, documentation improvements, and wording suggestions. All final implementation decisions and testing were created manually.

### Entry 1

- Tool used: ChatGPT
- Date: 02.11.2026
- Purpose: Brainstorming project management approaches, roadmap structure, task breakdown, and milestones.
- Outcome: The project work was divided into authentication, venue browsing, booking, profile and venue manager features. The tasks were manually reviewed and processed, and based on this, a Kanban board was created in GitHub.

### Entry 2

- Tool used: ChatGPT
- Date: 05.11.2026
- Purpose: A request was fulfilled to generate an example image of what a platform similar to Booking.com or Airbnb might look like.
- Outcome: The most suitable image was selected as a reference for the future platform, drawing inspiration from the colors and layout of the generated image. (ideas/references)

### Entry 3

- Tool used: Google Stitch
- Date: 06.11.2026
- Purpose: I requested some sample logos that would be suitable for our platform's branding.
- Outcome: Several logo designs were proposed, which inspired me to create my own (unfortunately, it wasn't used anywhere in the project except in the stylesheet, but it's a great logo for product branding).

### Entry 4

- Tool used: ChatGPT
- Date: 11.11.2026
- Purpose: Clarifying the differences between Vite and Next.js and discussing their suitability for the assignment.
- Outcome: Improved understanding of the tools and selection of Vite for the React application.

### Entry 5

- Tool used: ChatGPT
- Date: 02.12.2026
- Purpose: Help create automated tests for real booking and venue-management scenarios. 
- Outcome: Tests were added for night calculation, booking date conflicts, venue form validation and successful 204 API deletion responses. The test suite was run locally together with TypeScript, ESLint and production build checks.

### Entry 6

- Tool used: ChatGPT
- Date: 05.12.2026
- Purpose: Help write README template
- Outcome: The README file was written and edited manually

### Entry 7

- Tool used: ChatGPT
- Date: 02.12.2026
- Purpose: Help debug an error shown after a venue was successfully deleted. 
- Outcome: The issue was identified as the API returning a 204 “No Content” response. The API client has been updated to correctly handle successful empty responses, so the list of venues is now updated without displaying a false error message.

### Entry 8

- Tool used: ChatGPT
- Date: 25.11.2026
- Purpose: Help resolve venue manager access and clarify how manager accounts work
- Outcome: Access to venue manager features was tied to a role in the profile, rather than to a separate login form. Users can activate the venue manager role in their profile, and once their profile is updated, the property manager navigation panel and property management pages will become available to them.

### Entry 9

- Tool used: ChatGPT
- Date: 25.11.2026
- Purpose: Help fix the user session being lost after a page refresh.
- Outcome: The access token and profile data were stored in `sessionStorage` after login and restored when the application loaded. Authorized users remain logged in after refreshing the page within the same browser session.

### Entry 10

- Tool used: Github Copilot
- Date: Throughout the project
- Purpose: Help generate commit message
- Outcome: Commit messages became more consistent.

## Author

Vladyslav Serikov (Ell10tt)
