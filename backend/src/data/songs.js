// Starter library. Energy and start/end points are hand estimates:
// hosts improve the start points by dragging on the player.
// [videoId, title, artists, language, genres, energy, cueIn, cueOut]
const rows = [
  ['k4yXQkG2s1E', 'Kala Chashma', 'Badshah, Neha Kakkar', 'Hindi', 'Dance, Wedding', 9, 45, 125],
  ['NTHz9ephYTw', 'Kar Gayi Chull', 'Badshah, Neha Kakkar', 'Hindi', 'Dance', 9, 35, 110],
  ['udra3Mfw2oo', 'London Thumakda', 'Labh Janjua, Neha Kakkar', 'Hindi', 'Dance, Wedding', 9, 30, 110],
  ['0WtRNGubWGA', 'Balam Pichkari', 'Vishal Dadlani, Shalmali Kholgade', 'Hindi', 'Dance', 9, 40, 125],
  ['II2EO3Nw4m0', 'Badtameez Dil', 'Benny Dayal', 'Hindi', 'Dance', 9, 40, 120],
  ['JFcgOboQZ08', 'Dilbar', 'Neha Kakkar, Dhvani Bhanushali', 'Hindi', 'Dance', 8, 35, 110],
  ['_KhQT-LGb-4', 'Aankh Marey', 'Mika Singh, Neha Kakkar', 'Hindi', 'Dance, Wedding', 9, 30, 110],
  ['YmXJp4RtBCM', 'Proper Patola', 'Badshah, Diljit Dosanjh', 'Hindi', 'Dance', 8, 30, 105],
  ['Wd2B8OAotU8', 'Nashe Si Chadh Gayi', 'Arijit Singh', 'Hindi', 'Dance', 8, 40, 120],
  ['qFkNATtc3mc', 'Ghungroo', 'Arijit Singh, Shilpa Rao', 'Hindi', 'Dance', 8, 45, 125],
  ['l_MyUGq7pgs', 'Malhari', 'Vishal Dadlani', 'Hindi', 'Dance', 9, 40, 115],
  ['jCEdTq3j-0U', 'Gallan Goodiyaan', 'Sukhwinder Singh, Farhan Akhtar', 'Hindi', 'Dance, Wedding', 9, 45, 135],
  ['yIIGQB6EMAM', 'Bom Diggy Diggy', 'Zack Knight, Jasmin Walia', 'Hindi', 'Dance', 8, 30, 105],
  ['kd-6aw99DpA', 'Chak Lein De', 'Kailash Kher', 'Hindi', 'Dance', 7, 40, 115],
  ['3X7x4Ye-tqo', 'Nagada Sang Dhol', 'Shreya Ghoshal, Osman Mir', 'Hindi', 'Dance, Garba', 8, 45, 130],
  ['uv9Dv6fzg9w', 'Dholida', 'Janhvi Shrimankar, Shail Hada', 'Hindi', 'Dance, Garba', 8, 40, 120],
  ['gE3XkDXpB74', 'Udi Udi Jaye', 'Sukhwinder Singh, Bhoomi Trivedi', 'Hindi', 'Dance, Garba', 7, 40, 120],
  ['fdubeMFwuGs', 'Ilahi', 'Arijit Singh', 'Hindi', 'Dance, Romantic', 6, 40, 120],
  ['jHNNMj5bNQw', 'Kabira', 'Rekha Bhardwaj, Tochi Raina', 'Hindi', 'Romantic, Wedding', 4, 45, 130],
  ['Umqb9KENgmk', 'Tum Hi Ho', 'Arijit Singh', 'Hindi', 'Romantic', 3, 50, 140],
  ['BddP6PYo2gs', 'Kesariya', 'Arijit Singh', 'Hindi', 'Romantic, Wedding', 5, 50, 135],
  ['ElZfdU54Cp8', 'Apna Bana Le', 'Arijit Singh', 'Hindi', 'Romantic', 4, 50, 135],
  ['cYOB941gyXI', 'Hawayein', 'Arijit Singh', 'Hindi', 'Romantic', 4, 50, 135],
  ['hoNb6HuNmU0', 'Khairiyat', 'Arijit Singh', 'Hindi', 'Romantic', 3, 45, 130],
  ['AEIVhBS6baE', 'Gerua', 'Arijit Singh, Antara Mitra', 'Hindi', 'Romantic', 4, 50, 135],
  ['6FURuLYrR_Q', 'Ae Dil Hai Mushkil', 'Arijit Singh', 'Hindi', 'Romantic', 4, 50, 135],
  ['bzSTpdcs-EI', 'Channa Mereya', 'Arijit Singh', 'Hindi', 'Romantic', 4, 50, 135],
  ['Ps4aVpIESkc', 'Bekhayali', 'Arijit Singh', 'Hindi', 'Romantic', 5, 60, 145],
  ['PVxc5mIHVuQ', 'Pachtaoge', 'Arijit Singh', 'Hindi', 'Romantic', 3, 50, 135],
  ['gvyUuxdRdR4', 'Raataan Lambiyan', 'Jubin Nautiyal, Asees Kaur', 'Hindi', 'Romantic, Wedding', 4, 45, 130],
  ['RLzC55ai0eo', 'Heeriye', 'Jasleen Royal, Arijit Singh', 'Hindi', 'Romantic, Wedding', 5, 40, 120],
  ['_iktURk0X-A', 'Phir Bhi Tumko Chaahunga', 'Arijit Singh', 'Hindi', 'Romantic', 3, 50, 140],

  ['VNs_cCtdbPc', 'Brown Munde', 'AP Dhillon, Gurinder Gill', 'Punjabi', 'Party, Gym', 8, 35, 115],
  ['vX2cDW8LUWk', 'Excuses', 'AP Dhillon, Gurinder Gill', 'Punjabi', 'Party', 6, 30, 110],
  ['ZZJs4c8WBVU', 'Players', 'Badshah, Karan Aujla', 'Punjabi', 'Party', 9, 25, 100],
  ['U4qD41gPQMU', 'Softly', 'Karan Aujla', 'Punjabi', 'Party', 7, 25, 100],
  ['cl0a3i2wFcc', 'G.O.A.T.', 'Diljit Dosanjh', 'Punjabi', 'Party, Gym', 9, 35, 115],
  ['8qs2dZO6wcc', 'Naah', 'Harrdy Sandhu', 'Punjabi', 'Party, Wedding', 8, 35, 110],
  ['dZ0fwJojhrs', 'Lahore', 'Guru Randhawa', 'Punjabi', 'Party, Wedding', 8, 35, 110],
  ['YpkJO_GrCo0', 'Laung Laachi', 'Mannat Noor', 'Punjabi', 'Wedding, Romantic', 5, 35, 115],
  ['RKioDWlajvo', 'Lehanga', 'Jass Manak', 'Punjabi', 'Party, Wedding', 7, 30, 105],
  ['n_FCrCQ6-bA', '295', 'Sidhu Moose Wala', 'Punjabi', 'Gym', 6, 40, 120],

  ['yr7JFNsz5dU', 'Chogada', 'Darshan Raval, Asees Kaur', 'Gujarati', 'Garba, Wedding', 9, 35, 115],
  ['Iy9aw7SOVhA', 'Khalasi', 'Aditya Gadhvi', 'Gujarati', 'Garba, Folk', 8, 60, 145],

  ['2gcsgfzqN8k', 'Zingaat', 'Ajay-Atul', 'Marathi', 'Party, Wedding', 10, 45, 130],
  ['sUf2PtEZris', 'Shaky', 'Sanju Rathod', 'Marathi', 'Party', 8, 30, 105],
  ['OY5vL4aXMAo', 'Apsara Aali', 'Bela Shende, Ajay-Atul', 'Marathi', 'Lavani', 7, 45, 125],
  ['Ycv6zzy_Uac', 'Wajle Ki Bara', 'Bela Shende', 'Marathi', 'Lavani', 7, 45, 125],

  ['KUN5Uf9mObQ', 'Arabic Kuthu', 'Anirudh Ravichander, Jonita Gandhi', 'Tamil', 'Kuthu, Party', 9, 45, 130],
  ['fRD_3vJagxk', 'Vaathi Coming', 'Anirudh Ravichander', 'Tamil', 'Kuthu, Mass', 10, 40, 120],
  ['x6Q7c9RyMzk', 'Rowdy Baby', 'Dhanush, Dhee', 'Tamil', 'Kuthu, Party', 9, 45, 125],
  ['YR12Z8f1Dh8', 'Why This Kolaveri Di', 'Dhanush', 'Tamil', 'Party', 5, 35, 115],

  ['IHBRM5YXlD0', 'Naatu Naatu', 'Rahul Sipligunj, Kaala Bhairava', 'Telugu', 'Mass, Party', 10, 60, 145],
  ['Bg8Yb9zGYyA', 'Ramuloo Ramulaa', 'Anurag Kulkarni, Mangli', 'Telugu', 'Mass, Party', 9, 40, 120],
  ['2mDCVzruYzQ', 'Butta Bomma', 'Armaan Malik', 'Telugu', 'Melody', 6, 40, 120],

  ['OPf0YbXqDm0', 'Uptown Funk', 'Mark Ronson, Bruno Mars', 'English', 'Pop', 9, 65, 145],
  ['KQ6zr6kCPj8', 'Party Rock Anthem', 'LMFAO', 'English', 'EDM, Pop', 10, 100, 180],
  ['uSD4vsh1zDA', 'I Gotta Feeling', 'The Black Eyed Peas', 'English', 'Pop', 8, 55, 135],
  ['4NRXx6U8ABQ', 'Blinding Lights', 'The Weeknd', 'English', 'Pop', 8, 60, 140],
  ['TUVcZfQe-Kw', 'Levitating', 'Dua Lipa', 'English', 'Pop', 8, 45, 125],
  ['5NV6Rdv1a3I', 'Get Lucky', 'Daft Punk, Pharrell Williams', 'English', 'Pop', 7, 50, 130],
  ['ZbZSe6N_BXs', 'Happy', 'Pharrell Williams', 'English', 'Pop', 7, 25, 105],
  ['09R8_2nJtjg', 'Sugar', 'Maroon 5', 'English', 'Pop', 7, 50, 130],
  ['JGwWNGJdvx8', 'Shape of You', 'Ed Sheeran', 'English', 'Pop', 7, 55, 135],
  ['kJQP7kiw5Fk', 'Despacito', 'Luis Fonsi, Daddy Yankee', 'Spanish', 'Latin, Pop', 7, 80, 160],
  ['gdZLi9oWNZg', 'Dynamite', 'BTS', 'English', 'Pop', 8, 45, 125],
  ['PWgvGjAhvIw', 'Hey Ya!', 'Outkast', 'English', 'Pop, Hip-Hop', 9, 50, 130],
  ['0KSOMA3QBU0', 'Dark Horse', 'Katy Perry, Juicy J', 'English', 'Pop', 7, 50, 130],
  ['CevxZvSJLk8', 'Roar', 'Katy Perry', 'English', 'Pop', 7, 60, 140],
  ['nfs8NYg7yQM', 'Attention', 'Charlie Puth', 'English', 'Pop', 6, 45, 125],
  ['hT_nvWreIhg', 'Counting Stars', 'OneRepublic', 'English', 'Pop', 6, 45, 125],
  ['_ovdm2yX4MA', 'Levels', 'Avicii', 'English', 'EDM', 9, 30, 110],
  ['IcrbM1l_BoI', 'Wake Me Up', 'Avicii', 'English', 'EDM', 9, 60, 140],
  ['JRfuAukYTKg', 'Titanium', 'David Guetta, Sia', 'English', 'EDM', 8, 50, 130],
  ['1y6smkh6c-0', "Don't You Worry Child", 'Swedish House Mafia', 'English', 'EDM', 8, 55, 135],
  ['gCYcHz2k5x0', 'Animals', 'Martin Garrix', 'English', 'EDM', 10, 60, 140],
  ['YqeW9_5kURI', 'Lean On', 'Major Lazer, DJ Snake', 'English', 'EDM', 8, 50, 130],
  ['ALZHF5UqnU4', 'Alone', 'Marshmello', 'English', 'EDM', 8, 45, 125],
  ['60ItHLz5WEA', 'Faded', 'Alan Walker', 'English', 'EDM', 6, 55, 135],
  ['5qm8PH4xAss', 'In Da Club', '50 Cent', 'English', 'Hip-Hop', 8, 30, 110],
  ['GxBSyx85Kp8', 'Yeah!', 'Usher, Lil Jon, Ludacris', 'English', 'Hip-Hop', 9, 40, 120],
  ['tvTRZJ-4EyI', 'HUMBLE.', 'Kendrick Lamar', 'English', 'Hip-Hop', 8, 25, 105],
  ['2zNSgSzhBfM', "Can't Hold Us", 'Macklemore & Ryan Lewis', 'English', 'Hip-Hop', 9, 75, 155],
  ['2Vv-BfVoq4g', 'Perfect', 'Ed Sheeran', 'English', 'Love', 3, 60, 145],
  ['lp-EO5I60KA', 'Thinking Out Loud', 'Ed Sheeran', 'English', 'Love', 3, 60, 145],
  ['450p7goxZqg', 'All of Me', 'John Legend', 'English', 'Love', 3, 60, 145],
  ['RgKAFK5djSk', 'See You Again', 'Wiz Khalifa, Charlie Puth', 'English', 'Love', 4, 35, 120],
  ['nCkpzqqog4k', "I'm Not the Only One", 'Sam Smith', 'English', 'Love', 3, 50, 135],

  // Added NAUX-style hits (verified embeddable official YouTube videos)
  // Hindi Dance, Party & Recent Hits
  ['LK7-_dgAVQE', 'Tauba Tauba', 'Karan Aujla', 'Hindi', 'Dance, Party, Wedding', 9, 30, 110],
  ['roz9sXFkTuE', 'Aaj Ki Raat', 'Madhubanti Bagchi, Divya Kumar', 'Hindi', 'Dance, Party', 9, 40, 120],
  ['YxWlaYCA8MU', 'Jhoome Jo Pathaan', 'Arijit Singh, Sukriti Kakar', 'Hindi', 'Dance, Party', 9, 40, 120],
  ['VAdGW7QDJiU', 'Chaleya', 'Arijit Singh, Shilpa Rao', 'Hindi', 'Dance, Romantic', 7, 35, 115],
  ['huxhqphtDrM', 'Besharam Rang', 'Shilpa Rao, Caralisa Monteiro', 'Hindi', 'Dance, Party', 8, 40, 120],
  ['8LZgzAZ2lpQ', 'Abhi Toh Party Shuru Hui Hai', 'Badshah, Aastha Gill', 'Hindi', 'Dance, Party, Wedding', 9, 35, 115],
  ['6d5SS0gS5bU', 'Tainu Khabar Nahi', 'Arijit Singh', 'Hindi', 'Romantic, Dance', 6, 40, 120],
  ['9iIX4PBplAY', 'Kar Har Maidaan Fateh', 'Sukhwinder Singh, Shreya Ghoshal', 'Hindi', 'Gym, Party', 8, 45, 125],

  // Hindi Desi Hip-Hop & Club
  ['jFGKJBPFdUA', 'Apna Time Aayega', 'Ranveer Singh, DIVINE', 'Hindi', 'Desi Hip-Hop, Gym', 9, 35, 115],
  ['NbyHNASFi6U', 'Blue Eyes', 'Yo Yo Honey Singh', 'Hindi', 'Desi Hip-Hop, Party', 8, 30, 110],
  ['1bvYHkQxWmg', 'Makhna', 'Yo Yo Honey Singh, Neha Kakkar', 'Hindi', 'Desi Hip-Hop, Party', 8, 30, 110],
  ['nCD2hj6zJEc', 'Dheere Dheere', 'Yo Yo Honey Singh', 'Hindi', 'Party, Romantic', 7, 35, 115],
  ['VuG7ge_8I2Y', 'Maan Meri Jaan', 'King', 'Hindi', 'Desi Hip-Hop, Romantic', 6, 35, 115],

  // Hindi Sufi & Soulful
  ['T94PHkuydcw', 'Kun Faya Kun', 'A.R. Rahman, Javed Ali, Mohit Chauhan', 'Hindi', 'Sufi', 4, 65, 150],
  ['fSS_R91Nimw', 'Iktara', 'Kavita Seth, Amit Trivedi', 'Hindi', 'Sufi, Romantic', 4, 45, 130],
  ['dx4Teh-nv3A', 'Namo Namo', 'Amit Trivedi', 'Hindi', 'Sufi, Devotional', 5, 45, 130],
  ['qLCLvzTGFVM', 'Dil Mere', 'The Local Train', 'Hindi', 'Indie, Romantic, Sufi', 5, 35, 115],

  // Hindi Romantic & Classics
  ['iAIBF2ngbWY', 'Pehle Bhi Main', 'Vishal Mishra', 'Hindi', 'Romantic', 4, 45, 130],
  ['mF2BHtQh4EI', 'Shayad', 'Arijit Singh', 'Hindi', 'Romantic', 4, 45, 130],
  ['TbkJ5HhFXdg', 'Duniyaa', 'Akhil, Dhvani Bhanushali', 'Hindi', 'Romantic, Wedding', 5, 35, 115],
  ['oWKgpB2zpgw', 'Abhi Mujh Mein Kahin', 'Sonu Nigam', 'Hindi', 'Romantic', 3, 50, 135],

  // Punjabi Party, Desi Hip-Hop, Romantic & Sad
  ['vB0V3iCSzQw', 'AZUL', 'Guru Randhawa', 'Punjabi', 'Party', 8, 30, 110],
  ['4tywp83zkmk', 'Cheques', 'Shubh', 'Punjabi', 'Desi Hip-Hop, Gym, Party', 8, 25, 105],
  ['0pWsCiBvLOk', 'One Love', 'Shubh', 'Punjabi', 'Desi Hip-Hop, Romantic', 6, 30, 110],
  ['5Eqb_-j3FDA', 'Pasoori', 'Ali Sethi, Shae Gill', 'Punjabi', 'Party, Romantic', 6, 35, 120],
  ['rCoPr8UwRMc', 'Waalian', 'Harnoor', 'Punjabi', 'Romantic, Wedding', 5, 35, 115],
  ['E_SbwSe15y0', 'Ve Haaniyaan', 'Danny, Avvy Sra', 'Punjabi', 'Romantic, Wedding', 6, 35, 115],
  ['2eliQ_KR8yA', 'Khaab', 'Akhil', 'Punjabi', 'Sad, Romantic', 4, 40, 120],

  // Tamil Kuthu, Mass & Party
  ['eYq7WapuDLU', 'Enjoy Enjaami', 'Dhee, Arivu', 'Tamil', 'Kuthu, Party', 8, 45, 130],
  ['lM8h5Mm6ODo', 'Kaavaalaa', 'Anirudh Ravichander, Shilpa Rao', 'Tamil', 'Kuthu, Party', 9, 35, 115],
  ['1F3hm6MfR1k', 'Hukum', 'Anirudh Ravichander', 'Tamil', 'Mass', 10, 35, 115],
  ['ZdMZ40GSVmc', 'Badass', 'Anirudh Ravichander', 'Tamil', 'Mass, Gym', 10, 35, 115],

  // Telugu Melody
  ['0n7AWxYCj9I', 'Na Roja Nuvve', 'Hesham Abdul Wahab', 'Telugu', 'Melody', 4, 45, 125],

  // Malayalam Party, Mass & Melody
  ['tOM-nWPcR4U', 'Illuminati', 'Sushin Shyam, Dabzee', 'Malayalam', 'Party, Mass', 10, 35, 115],
  ['0G2VxhV_gXM', 'Malare', 'Vijay Yesudas', 'Malayalam', 'Melody', 3, 45, 130],

  // English Pop, Party & Throwbacks
  ['ekr2nIex040', 'APT.', 'ROSÉ, Bruno Mars', 'English', 'Pop, Party', 9, 25, 105],
  ['Pkh8UtuejGw', 'Señorita', 'Shawn Mendes, Camila Cabello', 'English', 'Pop', 6, 40, 120],
  ['kTJczUoc26U', 'STAY', 'The Kid LAROI, Justin Bieber', 'English', 'Pop', 8, 25, 105],
  ['q0hyYWKXF0Q', 'Dance Monkey', 'Tones And I', 'English', 'Pop', 7, 30, 110],
  ['mRD0-GxqHVo', 'Heat Waves', 'Glass Animals', 'English', 'Pop', 6, 40, 120],
  ['pRpeEdMmmQ0', 'Waka Waka', 'Shakira', 'English', 'Pop, Party', 9, 35, 115],
  ['tQ0yjYUFKAE', 'Peaches', 'Justin Bieber', 'English', 'Pop', 6, 30, 110],
  ['kffacxfA7G4', 'Baby', 'Justin Bieber', 'English', 'Pop', 7, 40, 120],
  ['b1kbLwvqugk', 'Anti-Hero', 'Taylor Swift', 'English', 'Pop', 6, 35, 115],
  ['nfWlot6h_JM', 'Shake It Off', 'Taylor Swift', 'English', 'Pop, Party', 8, 35, 115],
  ['e-ORhEE9VVg', 'Blank Space', 'Taylor Swift', 'English', 'Pop', 7, 35, 115],
  ['6Mgqbai3fKo', 'Chantaje', 'Shakira, Maluma', 'English', 'Pop, Party, Latin', 8, 30, 110],
  ['fJ9rUzIMcZQ', 'Bohemian Rhapsody', 'Queen', 'English', 'Rock, Pop, Other', 6, 60, 145],
  ['1w7OgIMMRc4', "Sweet Child O' Mine", "Guns N' Roses", 'English', 'Rock, Gym', 8, 45, 125],

  // English EDM
  ['cH4E_t3m3xM', 'Wolves', 'Selena Gomez, Marshmello', 'English', 'EDM, Pop', 7, 40, 120],
  ['tg00YEETFzg', 'We Found Love', 'Rihanna, Calvin Harris', 'English', 'EDM, Pop', 9, 45, 125],
  ['euCqAq6BRa4', 'Let Me Love You', 'DJ Snake, Justin Bieber', 'English', 'EDM, Pop', 7, 45, 125],
  ['3nQNiWdeH2Q', 'Heroes Tonight', 'Janji, Johnning', 'English', 'EDM', 8, 45, 125],

  // English Hip-Hop & Gym
  ['uelHwf8o7_U', 'Love The Way You Lie', 'Eminem, Rihanna', 'English', 'Hip-Hop', 7, 45, 125],
  ['YVkUvmDQ3HY', 'Without Me', 'Eminem', 'English', 'Hip-Hop', 8, 35, 115],
  ['_Yhyp-_hX2s', 'Lose Yourself', 'Eminem', 'English', 'Hip-Hop, Gym', 9, 55, 135],
  ['xpVfcZ0ZcFM', "God's Plan", 'Drake', 'English', 'Hip-Hop', 7, 30, 110],
  ['uxpDa-c-4Mc', 'Hotline Bling', 'Drake', 'English', 'Hip-Hop', 6, 40, 120],
  ['RubBzkZzpUA', 'Started From the Bottom', 'Drake', 'English', 'Hip-Hop, Gym', 8, 35, 115],
  ['ktvTqknDobU', 'Radioactive', 'Imagine Dragons', 'English', 'Gym, Pop', 7, 45, 125],
  ['7wtfhZwyrcc', 'Believer', 'Imagine Dragons', 'English', 'Gym, Pop', 8, 35, 115],
  ['gOsM-DYAEhY', 'Whatever It Takes', 'Imagine Dragons', 'English', 'Gym, Pop', 8, 35, 115],
  ['btPJPFnesV4', 'Eye of the Tiger', 'Survivor', 'English', 'Gym', 9, 35, 115],

  // English Love & Late Night
  ['hLQl3WQQoQ0', 'Someone Like You', 'Adele', 'English', 'Love', 2, 55, 140],
  ['SlPhMPnQ58k', 'Memories', 'Maroon 5', 'English', 'Love', 4, 40, 120],
  ['lWA2pjMjpBs', 'Diamonds', 'Rihanna', 'English', 'Pop, Love', 5, 45, 125],
  ['K3Qzzggn--s', 'SLOW DANCING IN THE DARK', 'Joji', 'English', 'Love', 3, 40, 125],
  ['L7mfjvdnPno', 'Falling', 'Trevor Daniel', 'English', 'Love', 4, 35, 115],

  // Hindi Retro (60s-90s Bollywood classics)
  ['UzXc_gJOC1Y', 'Chaiyya Chaiyya', 'Sukhwinder Singh, Sapna Awasthi', 'Hindi', 'Retro, Dance', 9, 45, 130],
  ['NNQkWpD7YTE', 'Jumma Chumma De De', 'Sudesh Bhosle, Kavita Krishnamurthy', 'Hindi', 'Retro, Dance', 9, 45, 125],
  ['C3tcvnEqN9I', 'Khaike Paan Banaraswala', 'Kishore Kumar', 'Hindi', 'Retro, Dance', 8, 35, 115],
  ['1vTKikUZNfE', 'Om Shanti Om (Meri Umar Ke)', 'Kishore Kumar', 'Hindi', 'Retro, Dance', 9, 30, 110],
  ['Xs5k7d6kzh8', 'Tamma Tamma Loge', 'Bappi Lahiri, Anuradha Paudwal', 'Hindi', 'Retro, Dance', 9, 40, 120],
  ['kKC1hAcPoI4', 'My Name Is Lakhan', 'Mohammed Aziz, Anuradha Paudwal', 'Hindi', 'Retro, Dance', 9, 45, 125],
  ['VR-ak1-RURU', 'O Haseena Zulfonwali', 'Mohammed Rafi, Asha Bhosle', 'Hindi', 'Retro, Dance', 7, 35, 115],
  ['sDvMQzMWjWs', 'Piya Tu Ab To Aaja', 'Asha Bhosle', 'Hindi', 'Retro, Dance', 8, 30, 110],
  ['FgMBDEU4emE', 'Dum Maro Dum', 'Asha Bhosle', 'Hindi', 'Retro, Dance', 8, 35, 115],
  ['9aUmlOzlHTc', 'Ek Do Teen', 'Alka Yagnik', 'Hindi', 'Retro, Dance', 9, 40, 120],
  ['x_elT6zkqN0', 'O O Jaane Jaana', 'Kamaal Khan', 'Hindi', 'Retro, Dance, Party', 9, 40, 120],
  ['FQzC23GLptE', 'Muqabla', 'Mano, Swarnalatha', 'Hindi', 'Retro, Dance', 9, 35, 115],
  ['qeOfhT44XWg', 'Tan Tana Tan', 'Abhijeet, Poornima', 'Hindi', 'Retro, Dance', 8, 35, 115],
  ['IBvg3WeqP1U', 'Bole Chudiyan', 'Udit Narayan, Alka Yagnik, Kavita Krishnamurthy', 'Hindi', 'Retro, Wedding, Dance', 8, 45, 130],

  // Haryanvi Party & Wedding
  ['zk3TC7O7eO8', '52 Gaj Ka Daman', 'Renuka Panwar', 'Haryanvi', 'Party, Wedding', 9, 35, 115],
  ['GftlBD-Apu8', 'Teri Aakhya Ka Yo Kajal', 'DC Madana', 'Haryanvi', 'Party, Wedding', 9, 35, 115],
  ['cZSrWoBMSrg', 'Gypsy (Balam Thanedar)', 'GD Kaur', 'Haryanvi', 'Party', 9, 30, 110],
  ['ou-litQ9hWQ', 'Solid Body', 'Raju Punjabi, Sheenam Katholic', 'Haryanvi', 'Party', 9, 30, 110],
  ['FCPaLWUwL-g', 'Chatak Matak', 'Renuka Panwar', 'Haryanvi', 'Party, Wedding', 8, 30, 110],
  ['MD2Or5ZxBSs', 'Gajban Pani Ne Challi', 'Vishvajeet Choudhary', 'Haryanvi', 'Party', 8, 35, 115],
  ['qfSrPyX5Svk', 'Kabootar', 'Renuka Panwar, Surender Romio', 'Haryanvi', 'Party', 8, 30, 110],
  ['Mlj0hdOG4QQ', 'Bahu Kale Ki', 'Gajender Phogat, Anu Kadyan', 'Haryanvi', 'Party, Wedding', 8, 30, 110],

  // Bhojpuri Party
  ['Gr8G_ldltDE', 'Lollipop Lagelu', 'Pawan Singh', 'Bhojpuri', 'Party', 10, 35, 115],
  ['2Mv8UOiyTq0', 'Rinkiya Ke Papa', 'Manoj Tiwari', 'Bhojpuri', 'Party', 9, 35, 115],
  ['c4JD7rEtIj8', 'Chhalakata Hamro Jawaniya', 'Pawan Singh, Priyanka Singh', 'Bhojpuri', 'Party', 9, 35, 115],
  ['QUS6cKea8Ew', 'Pudina Ae Haseena', 'Pawan Singh, Anupama Yadav', 'Bhojpuri', 'Party', 8, 30, 110],

  // Rajasthani Folk, Party & Wedding
  ['1gukvtH_a3I', 'Chaudhary', 'Amit Trivedi, Mame Khan', 'Rajasthani', 'Folk, Party', 7, 45, 130],
  ['CU1tFtk_NFY', 'Ghoomar', 'Shreya Ghoshal, Swaroop Khan', 'Rajasthani', 'Folk, Wedding', 7, 45, 130],
  ['FjQk-2jHevs', 'Pallo Latke', 'Jyotica Tangri, Fazilpuria', 'Rajasthani', 'Folk, Party, Wedding', 8, 35, 115],
  ['IEQ9Vj8lPa4', 'Kesariya Balam', 'Mame Khan', 'Rajasthani', 'Folk', 4, 45, 130],
  ['_-65XaYsn8w', 'Bannado', 'Sachin-Jigar, Tochi Raina, Bhungarkhan Manganiar', 'Rajasthani', 'Folk, Wedding', 6, 40, 120],

  // Bengali Party, Folk & Romantic
  ['SD4Z8dlZPd8', 'Genda Phool', 'Badshah, Payal Dev', 'Bengali', 'Party, Folk', 9, 30, 110],
  ['Se6HAC3bonE', 'Le Paglu Dance', 'Jeet Gannguli', 'Bengali', 'Party', 9, 35, 115],
  ['GnDM9FvDz4E', 'Khoka Chalu Cheez', 'Savvy', 'Bengali', 'Party', 9, 35, 115],
  ['eORVpaICbzk', 'Mon Majhi Re', 'Arijit Singh', 'Bengali', 'Romantic', 4, 45, 130],
  ['OyOVxiM-4jA', 'Bawshonto Eshe Geche', 'Anupam Roy', 'Bengali', 'Folk, Romantic', 5, 40, 120],
  ['V6lTGwzUTYM', 'Kacha Badam', 'Bhuban Badyakar', 'Bengali', 'Party', 9, 25, 105],

  // Kannada Party, Mass & Folk
  ['ba2cOls3Bv0', 'Ra Ra Rakkamma', 'Nakash Aziz, Sunidhi Chauhan', 'Kannada', 'Party, Mass', 9, 35, 115],
  ['Ysf4QRrcLGM', 'Karabu', 'Chandan Shetty', 'Kannada', 'Party, Mass', 9, 35, 115],
  ['V3-Fd8wPuRA', 'Tagaru Banthu Tagaru', 'Anthony Daasan', 'Kannada', 'Mass, Party', 9, 35, 115],
  ['m-5ck3BuT1o', 'Varaha Roopam', 'Sai Vignesh, Ajaneesh Loknath', 'Kannada', 'Folk, Mass, Devotional', 8, 50, 135],
  ['IV8hEhZDT0s', 'Chuttu Chuttu', 'Arjun Janya', 'Kannada', 'Party, Folk', 9, 35, 115],

  // Extra Gujarati, Marathi & Telugu
  ['4a25J3p0kVI', 'Dholi Taro Dhol Baaje', 'Kavita Krishnamurthy, Vinod Rathod, Karsan Sagathiya', 'Gujarati', 'Garba, Wedding', 9, 45, 130],
  ['C7u6rtswjCU', 'Odhani', 'Neha Kakkar, Darshan Raval', 'Gujarati', 'Garba, Party', 8, 35, 115],
  ['2KaDL9TSja0', 'Kombdi Palali', 'Anand Shinde, Vaishali Samant', 'Marathi', 'Party, Wedding', 10, 35, 115],
  ['u6rKhw7nFbE', 'Dolby Walya', 'Ajay-Atul, Nagesh Morwekar', 'Marathi', 'Party, Wedding', 9, 35, 115],
  ['r6tU3GvJ5so', 'Chandra', 'Shreya Ghoshal, Ajay-Atul', 'Marathi', 'Lavani, Wedding', 8, 45, 130],
  ['T6w78g0gihM', 'Yad Lagla', 'Ajay Gogavale', 'Marathi', 'Romantic', 5, 45, 130],
  ['txHO7PLGE3o', 'Srivalli', 'Sid Sriram', 'Telugu', 'Melody', 5, 40, 125],

  // Rock (English & Hindi)
  ['eVTXPUF4Oz4', 'In The End', 'Linkin Park', 'English', 'Rock, Gym', 9, 40, 120],
  ['kXYiU_JCYtU', 'Numb', 'Linkin Park', 'English', 'Rock, Gym', 9, 35, 115],
  ['hTWKbfoikeg', 'Smells Like Teen Spirit', 'Nirvana', 'English', 'Rock, Gym', 9, 45, 125],
  ['v2AC41dglnM', 'Thunderstruck', 'AC/DC', 'English', 'Rock, Gym', 10, 45, 130],
  ['l482T0yNkeo', 'Highway to Hell', 'AC/DC', 'English', 'Rock, Gym', 9, 35, 115],
  ['vx2u5uUu3DE', "It's My Life", 'Bon Jovi', 'English', 'Rock, Party, Gym', 9, 45, 125],
  ['8SbUC-UaAxE', 'November Rain', "Guns N' Roses", 'English', 'Rock', 5, 65, 150],
  ['6Ejga4kJUts', 'Zombie', 'The Cranberries', 'English', 'Rock, Other', 7, 50, 130],
  ['fV4DiAyExN0', 'The Reason', 'Hoobastank', 'English', 'Rock, Sad', 4, 45, 125],
  ['L_jWHffIx5E', 'All Star', 'Smash Mouth', 'English', 'Rock, Party, Other', 8, 35, 115],
  ['qU9mHegkTc4', '505', 'Arctic Monkeys', 'English', 'Rock, Indie', 6, 45, 130],
  ['zZasH6qkn8M', 'Sadda Haq', 'Mohit Chauhan', 'Hindi', 'Rock, Gym', 9, 45, 125],
  ['R03cqGg40GU', 'Choo Lo', 'The Local Train', 'Hindi', 'Indie, Rock, Sad', 5, 45, 130],

  // Indie (Hindi & English)
  ['gJHSDZfJrRY', 'Kasoor', 'Prateek Kuhad', 'Hindi', 'Indie, Romantic', 4, 40, 125],
  ['vA86QFrXoho', 'Alag Aasmaan', 'Anuv Jain', 'Hindi', 'Indie, Lo-Fi', 3, 45, 130],
  ['jO2viLEW-1A', 'Baarishein', 'Anuv Jain', 'Hindi', 'Indie, Romantic, Sad', 3, 40, 125],
  ['nLnp0tpZ0ok', 'Riptide', 'Vance Joy', 'English', 'Indie, Pop', 6, 35, 115],
  ['rVeMiVU77wo', 'Breezeblocks', 'alt-J', 'English', 'Indie, Other', 5, 45, 125],
  ['RBumgq5yVrA', 'Let Her Go', 'Passenger', 'English', 'Indie, Lo-Fi, Sad', 3, 45, 130],

  // R&B & Soul
  ['UqyT8IEBkvY', '24K Magic', 'Bruno Mars', 'English', 'R&B, Party', 9, 35, 115],
  ['34Na4j8AVgA', 'Starboy', 'The Weeknd, Daft Punk', 'English', 'R&B, Party', 8, 40, 120],
  ['XXYlFuWEuKI', 'Save Your Tears', 'The Weeknd', 'English', 'R&B, Pop', 7, 35, 115],
  ['4m1EFMoRFvY', 'Single Ladies', 'Beyoncé', 'English', 'R&B, Dance', 9, 35, 115],
  ['izGwDsrQ1eQ', 'Careless Whisper', 'George Michael', 'English', 'R&B, Retro, Love', 4, 45, 130],
  ['SR6iYWJxHqs', 'Grenade', 'Bruno Mars', 'English', 'R&B, Sad', 5, 40, 120],
  ['ekzHIouo8Q4', 'When I Was Your Man', 'Bruno Mars', 'English', 'R&B, Sad', 3, 45, 130],
  ['3AtDnEC4zak', "We Don't Talk Anymore", 'Charlie Puth, Selena Gomez', 'English', 'R&B, Pop', 6, 40, 120],
  ['Zi_XLOBDo_Y', 'Billie Jean', 'Michael Jackson', 'English', 'R&B, Pop, Retro', 8, 45, 125],
  ['oRdxUFDoQe0', 'Beat It', 'Michael Jackson', 'English', 'Rock, Pop, Retro', 9, 45, 125],
  ['sOnqjkJTMaA', 'Thriller', 'Michael Jackson', 'English', 'Pop, Retro, Other', 8, 50, 130],
  ['4fndeDfaWCg', 'I Want It That Way', 'Backstreet Boys', 'English', 'Pop, R&B, Retro', 6, 40, 120],

  // Lo-Fi & Sad
  ['8ofCZObsnOo', 'Dandelions', 'Ruth B.', 'English', 'Lo-Fi, Love', 3, 40, 125],
  ['xRb8hxwN5zc', 'Tera Ban Jaunga', 'Akhil Sachdeva, Tulsi Kumar', 'Hindi', 'Lo-Fi, Romantic', 4, 40, 125],
  ['SmaY7RfBgas', 'Agar Tum Saath Ho', 'Alka Yagnik, Arijit Singh', 'Hindi', 'Sad, Romantic', 3, 50, 135],

  // K-Pop, Latin & Afrobeats
  ['9bZkp7q19f0', 'Gangnam Style', 'PSY', 'Korean', 'K-Pop, Party, Other', 10, 40, 120],
  ['WMweEpGlu_U', 'Butter', 'BTS', 'Korean', 'K-Pop, Pop, Party', 8, 30, 110],
  ['IHNzOHi8sJs', 'DDU-DU DDU-DU', 'BLACKPINK', 'Korean', 'K-Pop, Dance', 9, 35, 115],
  ['2S24-y0Ij3Y', 'Kill This Love', 'BLACKPINK', 'Korean', 'K-Pop, Dance, Gym', 9, 35, 115],
  ['Qc7_zRjH808', 'Cupid', 'FIFTY FIFTY', 'Korean', 'K-Pop, Pop, Lo-Fi', 6, 30, 110],
  ['WcIcVapfqXw', 'Calm Down', 'Rema, Selena Gomez', 'English', 'Afrobeats, Party', 7, 30, 110],
  ['hcm55lU9knw', 'Ai Se Eu Te Pego', 'Michel Teló', 'Other', 'Latin, Party, Other', 8, 30, 110],
  ['fLexgOxsZu0', 'The Lazy Song', 'Bruno Mars', 'English', 'R&B, Other', 6, 35, 115],
  ['djV11Xbc914', 'Take On Me', 'a-ha', 'English', 'Retro, Pop, Other', 8, 40, 120],
  ['LOZuxwVk7TU', 'Toxic', 'Britney Spears', 'English', 'Pop, Dance', 9, 35, 115],
  ['CduA0TULnow', 'Oops!...I Did It Again', 'Britney Spears', 'English', 'Pop, Retro', 8, 35, 115],

  // Devotional & Festive
  ['AETFvQonfV8', 'Hanuman Chalisa', 'Gulshan Kumar, Hariharan', 'Hindi', 'Devotional', 5, 55, 140],

  // Instrumental & Other (plus Other language)
  ['y6120QOlsfU', 'Sandstorm', 'Darude', 'Other', 'Instrumental, EDM, Other', 10, 30, 110],
  ['dQw4w9WgXcQ', 'Never Gonna Give You Up', 'Rick Astley', 'English', 'Retro, Pop, Other', 8, 35, 115],
  ['7PCkvCPvDXk', 'All About That Bass', 'Meghan Trainor', 'English', 'Pop, Other', 7, 35, 115],
  ['T3E9Wjbq44E', 'Stereo Hearts', 'Gym Class Heroes, Adam Levine', 'English', 'Pop, Hip-Hop, Other', 7, 35, 115],
  ['kt0g4dWxEBo', 'I Like Me Better', 'Lauv', 'English', 'Pop, Lo-Fi', 6, 30, 110],
];

const list = (s) => s.split(',').map((x) => x.trim());

export default rows.map(([videoId, title, artists, language, genres, energy, cueIn, cueOut]) => ({
  videoId, title, artists: list(artists), language, genres: list(genres), energy, cueIn, cueOut,
}));
