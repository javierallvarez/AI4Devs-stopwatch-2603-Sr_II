## Alumno: Javier ÁLvarez García
### He usado Gemini como chatbot para el ejercicio

### Prompt 1
I want to create a Stopwatch app similar to the uploaded image,

Separate the html and javascript code into index.html and script.js

- Use JS Vanilla
- Apply the SOLID principles
- Implement all necesary logs in the console
- Catch all possible exceptions
- For CSS use tailwind
- Make it responsive website, with a frontend based in the style and colour hierarchy of Spotify

Functional criteria:
- The user can select between two options (cards): Stopwatch and Countdown
- Once the user can see stopwatch, they will be able to see the time '00.00.00',  the Start/Pause/Continue button (this have to change depending the logical available action) and the Clear button to get back to 0. Also include a Back button to come back to the card selection page
- When the user selects countdown, they can see the time as well '00.00.00', an input where select minutes and a Next button. Once the minutes are chosen, they can see the time, the Start/Pause/Continue button and the clear button. Include the possibility to come back to the minutes selection and the main page (cards selection)

General criteria:
- Add a macos/apple style title and description, the app name is iTime.
- Ask me all the extra information that you need before build it. Every idea to get a modern 2026 style and functional app is welcome 


### Prompt 2 -- tras sus preguntas
1. Use a functional approach using a central state store. Convert mnutes to the HH:MM:SS format inmediately.  Yes, apply persistence: if the user refresh the page let the timer continue.
2. Use color based on the chosen action, the mentioned colours are a good idea. Use a scroller/dial to get the hybrid version. Apply a completion chime for the countdown
3. Yes, implement a lap feature and the progress ring

Use the spotify black and green, and Heroicons 

For the back navigation, use a smooth transition
