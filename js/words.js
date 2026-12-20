// The built-in word banks. Each bank sits in a cluster; both can be switched on and off in the app.
// `on: true` banks are switched on the first time the app opens.
const DEFAULT_BANKS = [
  // ---------- Classic ----------
  { id: 'actions', cluster: 'Classic', name: 'Actions', on: true, words: [
    'Brushing teeth', 'Riding a bike', 'Swimming', 'Climbing a ladder', 'Juggling', 'Fishing', 'Taking a selfie',
    'Walking a dog', 'Baking a cake', 'Mowing the lawn', 'Tying shoelaces', 'Jumping rope', 'Washing dishes',
    'Changing a diaper', 'Sneezing', 'Yawning', 'Typing', 'Painting a wall', 'Driving a car', 'Rowing a boat',
    'Ice skating', 'Surfing', 'Playing the drums', 'Hula hooping', 'Shoveling snow', 'Lifting weights',
    'Blowing up a balloon', 'Making a sandwich', 'Brushing hair', 'Flying a kite', 'Hammering a nail',
    'Opening a stubborn jar', 'Walking on ice', 'Folding laundry', 'Reading a map', 'Taking out the trash',
    'Feeding a baby', 'Milking a cow', 'Building a snowman', 'Chopping wood'] },
  { id: 'animals', cluster: 'Classic', name: 'Animals', on: true, words: [
    'Elephant', 'Kangaroo', 'Penguin', 'Giraffe', 'Monkey', 'Snake', 'Flamingo', 'Crab', 'Gorilla', 'Octopus',
    'Frog', 'Rabbit', 'Chicken', 'Horse', 'Dolphin', 'Shark', 'Lion', 'Bear', 'Owl', 'Eagle', 'Turtle', 'Spider',
    'Butterfly', 'Bee', 'Squirrel', 'Cat', 'Duck', 'Cow', 'Pig', 'Crocodile', 'Peacock', 'Sloth', 'Camel', 'Seal',
    'Bat', 'Hedgehog', 'Woodpecker', 'Jellyfish', 'Lobster', 'Ostrich', 'Zebra', 'Mosquito'] },
  { id: 'objects', cluster: 'Classic', name: 'Things', on: true, words: [
    'Umbrella', 'Scissors', 'Toothbrush', 'Camera', 'Telephone', 'Ladder', 'Vacuum cleaner', 'Hair dryer',
    'Remote control', 'Microwave', 'Lawn mower', 'Stapler', 'Guitar', 'Piano', 'Trampoline', 'Wheelbarrow',
    'Fire extinguisher', 'Shopping cart', 'Escalator', 'Elevator', 'Washing machine', 'Bow and arrow', 'Sword',
    'Backpack', 'Sunglasses', 'Pillow', 'Alarm clock', 'Rubber duck', 'Yo-yo', 'Bubble wrap', 'Selfie stick',
    'Pogo stick', 'Zipper', 'Hammock', 'Telescope', 'Toaster', 'Paper airplane', 'Balloon', 'Seesaw'] },
  { id: 'jobs', cluster: 'Classic', name: 'Jobs', on: true, words: [
    'Firefighter', 'Doctor', 'Dentist', 'Chef', 'Pilot', 'Police officer', 'Teacher', 'Waiter', 'Hairdresser',
    'Photographer', 'Astronaut', 'Plumber', 'Painter', 'Mail carrier', 'Lifeguard', 'Farmer', 'Magician', 'Clown',
    'Mime', 'Orchestra conductor', 'Referee', 'Cowboy', 'Lumberjack', 'Surgeon', 'Barber', 'DJ', 'Personal trainer',
    'Construction worker', 'Taxi driver', 'Scuba diver', 'Zookeeper', 'Librarian', 'Window cleaner',
    'Ballet dancer', 'Weather forecaster', 'Bodybuilder', 'Tightrope walker', 'Ventriloquist'] },
  { id: 'sports', cluster: 'Classic', name: 'Sports & hobbies', on: true, words: [
    'Basketball', 'Bowling', 'Golf', 'Tennis', 'Baseball', 'Boxing', 'Karate', 'Skiing', 'Snowboarding',
    'Skateboarding', 'Archery', 'Fencing', 'Volleyball', 'Soccer', 'Football', 'Hockey', 'Gymnastics', 'Yoga',
    'Knitting', 'Gardening', 'Bird watching', 'Rock climbing', 'Kayaking', 'Ping pong', 'Darts', 'Pole vault',
    'Diving', 'Wrestling', 'Horse riding', 'Cheerleading', 'Breakdancing', 'Karaoke', 'Camping', 'Cycling',
    'Limbo', 'Tug of war', 'Sumo wrestling', 'Figure skating'] },
  { id: 'places', cluster: 'Classic', name: 'Places', on: true, words: [
    'Beach', 'Library', 'Airport', 'Zoo', 'Hospital', 'Gym', 'Movie theater', 'Restaurant', 'Haunted house',
    'Circus', 'Grocery store', 'Car wash', "Dentist's office", 'Roller coaster', 'Swimming pool', 'Bowling alley',
    'Laundromat', 'Space station', 'Desert island', 'Jungle', 'Volcano', 'Igloo', 'Castle', 'Farm', 'Wedding',
    'Ski lift', 'Water park', 'Museum', 'Bakery', 'Construction site', 'Fire station', 'Pirate ship',
    'Submarine', 'Treehouse', 'Concert', 'Classroom', 'Parking lot'] },

  // ---------- Movies, TV & books ----------
  { id: 'movies', cluster: 'Movies, TV & books', name: 'Movies', on: true, words: [
    'Titanic', 'Jaws', 'Star Wars', 'The Lion King', 'Frozen', 'Toy Story', 'Jurassic Park', 'Finding Nemo',
    'Home Alone', 'Ghostbusters', 'The Wizard of Oz', 'Back to the Future', 'Harry Potter', 'E.T.', 'Shrek',
    'Rocky', 'Spider-Man', 'Batman', 'Mary Poppins', 'The Little Mermaid', 'Up', 'Cars', 'Moana',
    'Ratatouille', 'Grease', 'King Kong', 'Jumanji', 'The Karate Kid', 'Top Gun', 'Pirates of the Caribbean',
    'Indiana Jones', 'The Matrix', 'Despicable Me', 'Beauty and the Beast', 'Elf', 'Free Willy', 'Inside Out',
    'Coco', 'Mrs. Doubtfire'] },
  { id: 'characters', cluster: 'Movies, TV & books', name: 'Famous characters', on: true, words: [
    'Superman', 'Darth Vader', 'Cinderella', 'Mickey Mouse', 'SpongeBob', 'Pinocchio', 'Peter Pan',
    'Captain Hook', 'Dracula', "Frankenstein's monster", 'Sherlock Holmes', 'Robin Hood', 'Tarzan',
    'Wonder Woman', 'The Hulk', 'Mario', 'Pac-Man', 'Yoda', 'Elsa', 'Buzz Lightyear', 'Winnie the Pooh',
    'The Grinch', 'Scooby-Doo', 'Tinker Bell', 'Godzilla', 'Popeye', 'Zorro', 'Willy Wonka', 'Captain America',
    'Thor', 'Iron Man', 'Easter Bunny', 'Tooth Fairy', 'Pikachu', 'Sonic the Hedgehog', 'Homer Simpson',
    'Big Bad Wolf'] },
  { id: 'tv', cluster: 'Movies, TV & books', name: 'TV shows', on: true, words: [
    'Friends', 'The Simpsons', 'Stranger Things', 'Game of Thrones', 'The Office', 'Breaking Bad', 'Seinfeld',
    'SpongeBob SquarePants', 'Sesame Street', 'Doctor Who', 'Star Trek', 'Survivor', 'Jeopardy!',
    'Wheel of Fortune', 'American Idol', 'The Walking Dead', 'Grey\'s Anatomy', 'Squid Game', 'The Mandalorian',
    'Bluey', 'Peppa Pig', 'Scooby-Doo, Where Are You!', 'The Muppet Show', 'Family Guy', 'South Park',
    'Gilligan\'s Island', 'Baywatch', 'Lost', 'The Crown', 'Wednesday', 'Ted Lasso', 'Modern Family',
    'How I Met Your Mother', 'The Big Bang Theory', 'MasterChef', 'The Great British Bake Off', 'Shark Tank',
    'Pokémon', 'Sherlock', 'Cheers'] },
  { id: 'books', cluster: 'Movies, TV & books', name: 'Books', on: true, words: [
    'The Cat in the Hat', 'Green Eggs and Ham', 'The Very Hungry Caterpillar', 'Where the Wild Things Are',
    'Charlotte\'s Web', 'Alice in Wonderland', 'The Wizard of Oz', 'Treasure Island', 'Robinson Crusoe',
    'Moby-Dick', 'Romeo and Juliet', 'Hamlet', 'Frankenstein', 'Dracula', 'The Hobbit', 'The Lord of the Rings',
    'Harry Potter', 'The Hunger Games', 'Twilight', 'Little Women', 'Pride and Prejudice', 'Of Mice and Men',
    'The Great Gatsby', 'To Kill a Mockingbird', 'Gulliver\'s Travels', 'The Jungle Book', 'Peter Rabbit',
    'Goodnight Moon', 'Curious George', 'Diary of a Wimpy Kid', 'Matilda', 'Charlie and the Chocolate Factory',
    'The Lion, the Witch and the Wardrobe', 'Winnie-the-Pooh', 'The Very Busy Spider', 'Around the World in 80 Days',
    'The Odyssey', 'Don Quixote', 'Jurassic Park', 'Oliver Twist'] },
  { id: 'tales', cluster: 'Movies, TV & books', name: 'Fairy tales & legends', on: false, words: [
    'Goldilocks', 'Little Red Riding Hood', 'Jack and the Beanstalk', 'The Three Little Pigs', 'Sleeping Beauty',
    'Rapunzel', 'Hansel and Gretel', 'Snow White', 'The Tortoise and the Hare', 'The Boy Who Cried Wolf',
    'King Arthur', 'Sword in the stone', 'Medusa', 'Hercules', 'Bigfoot', 'Loch Ness Monster', 'Unicorn',
    'Dragon', 'Genie in a lamp', 'Mermaid', 'Troll under the bridge', 'The Frog Prince', 'Humpty Dumpty',
    'The Pied Piper', 'Cyclops', 'Werewolf', 'Wizard', 'Pegasus', 'Leprechaun', 'Phoenix', 'Minotaur',
    'Aladdin', 'Rumpelstiltskin', 'The Gingerbread Man', 'Puss in Boots', 'The Ugly Duckling'] },

  // ---------- Family & kids ----------
  { id: 'kids', cluster: 'Family & kids', name: 'Easy for kids', on: false, words: [
    'Jumping', 'Sleeping', 'Eating ice cream', 'Crying', 'Laughing', 'Running', 'Clapping', 'Dancing',
    'Swimming', 'Robot', 'Dinosaur', 'Monkey', 'Elephant', 'Snake', 'Frog', 'Bunny', 'Puppy', 'Kitten', 'Fish',
    'Bird', 'Airplane', 'Train', 'Car', 'Rocket', 'Ghost', 'Monster', 'Baby', 'Superhero', 'Princess', 'Pirate',
    'King', 'Ballerina', 'Wiggly worm', 'Spider', 'Bouncing ball', 'Teddy bear', 'Snowman', 'Rain'] },
  { id: 'toys', cluster: 'Family & kids', name: 'Toys & games', on: false, words: [
    'Jack-in-the-box', 'Building blocks', 'Jigsaw puzzle', "Rubik's cube", 'Slinky', 'Video game',
    'Board game', 'Dollhouse', 'Toy train', 'Remote control car', 'Hopscotch', 'Hide and seek',
    'Musical chairs', 'Tag', 'Marbles', 'Water gun', 'Pillow fight', 'Sandcastle', 'Swing set', 'Slide',
    'Merry-go-round', 'Blowing bubbles', 'Modeling clay', 'Lego', 'Frisbee', 'Tic-tac-toe',
    'Rock paper scissors', 'Simon says', 'Duck duck goose', 'Piñata', 'Spinning top', 'Bouncy castle',
    'Card trick', 'Puppet show', 'Kaleidoscope'] },
  { id: 'food', cluster: 'Family & kids', name: 'Food', on: false, words: [
    'Spaghetti', 'Pizza', 'Hot dog', 'Ice cream cone', 'Popcorn', 'Banana', 'Corn on the cob', 'Lemon',
    'Chewing gum', 'Cotton candy', 'Taco', 'Hamburger', 'Soup', 'Pancakes', 'Birthday cake', 'Watermelon',
    'Lollipop', 'Coconut', 'Sushi', 'Cereal', 'Hot pepper', 'Onion', 'Peanut butter sandwich', 'French fries',
    'Milkshake', 'Donut', 'Pretzel', 'Fried egg', 'Bacon', 'Popsicle', 'Marshmallow', 'Pineapple', 'Coffee',
    'Jelly', 'Noodles', 'Toast', 'Carrot', 'Cheese'] },

  // ---------- Holidays & seasons ----------
  { id: 'christmas', cluster: 'Holidays & seasons', name: 'Christmas', on: false, words: [
    'Santa Claus', 'Reindeer', 'Rudolph', 'Christmas tree', 'Wrapping presents', 'Snowball fight',
    'Hanging stockings', 'Elf', 'Sleigh ride', 'Caroling', 'Mistletoe', 'Candy cane', 'Gingerbread house',
    'Opening presents', 'Nutcracker', 'Chimney', 'Snow angel', 'Hot cocoa', 'Decorating the tree',
    'Ugly sweater', 'Advent calendar', 'Fruitcake', 'Christmas lights', 'Star on top of the tree',
    'Jingle bells', 'Frosty the Snowman', 'Nativity scene', 'Eggnog', 'Wreath', 'Office party',
    'Leaving cookies for Santa', 'Sledding', "Santa's workshop", 'Christmas morning', 'Tinsel', 'Naughty list'] },
  { id: 'winter', cluster: 'Holidays & seasons', name: 'Winter', on: false, words: [
    'Snowman', 'Sledding', 'Skiing', 'Shivering', 'Shoveling snow', 'Icicle', 'Snowflake', 'Mittens', 'Scarf',
    'Fireplace', 'Ice fishing', 'Polar bear', 'Blizzard', 'Slipping on ice', 'Frozen lake', 'Snow boots',
    'Earmuffs', 'Scraping the windshield', 'Catching snowflakes on your tongue', 'Hot soup', 'Snowplow',
    'Cozy blanket', 'Hockey', 'Chattering teeth', 'Building a fort', 'Frostbite', 'New Year countdown'] },
  { id: 'halloween', cluster: 'Holidays & seasons', name: 'Halloween', on: false, words: [
    'Trick-or-treating', 'Carving a pumpkin', 'Ghost', 'Witch', 'Vampire', 'Mummy', 'Zombie', 'Skeleton',
    'Black cat', 'Haunted house', 'Spider web', 'Candy corn', 'Werewolf', 'Costume party', 'Bobbing for apples',
    'Scarecrow', 'Bat', 'Graveyard', "Jack-o'-lantern", 'Broomstick', 'Cauldron', 'Spooky story', 'Full moon',
    'Pumpkin patch', 'Fortune teller', 'Crystal ball', 'Hayride', 'Haunted mirror'] },
  { id: 'summer', cluster: 'Holidays & seasons', name: 'Summer', on: false, words: [
    'Sunburn', 'Building a sandcastle', 'Surfing', 'Barbecue', 'Ice cream truck', 'Fireworks',
    'Roasting marshmallows', 'Water balloon fight', 'Running through a sprinkler', 'Sunbathing',
    'Lemonade stand', 'Mosquito bite', 'Road trip', 'Canoeing', 'Picnic', 'Flip-flops', 'Cannonball',
    'Beach volleyball', 'Jet ski', 'Seagull stealing food', 'Snorkeling', 'Waterslide', 'Hot sand',
    'Melting ice cream', 'Sunscreen'] },

  // ---------- Challenge ----------
  { id: 'idioms', cluster: 'Challenge', name: 'Sayings', on: false, words: [
    'Raining cats and dogs', 'Break a leg', 'Piece of cake', 'Spill the beans', 'Hit the road',
    'Let the cat out of the bag', 'Cold feet', 'Under the weather', 'Bite the bullet', 'Cry over spilled milk',
    'Hold your horses', 'Butterflies in your stomach', 'Once in a blue moon', 'Head over heels',
    'Walking on eggshells', 'Cost an arm and a leg', 'Barking up the wrong tree', 'Burn the midnight oil',
    'Elephant in the room', "Pull someone's leg", 'Sit on the fence', 'Bull in a china shop', 'Hit the sack',
    'Couch potato', 'The ball is in your court', 'Rock the boat', 'Jump the gun', 'On cloud nine',
    'Go bananas', 'Face the music', 'Fish out of water', 'Big fish in a small pond'] },
  { id: 'emotions', cluster: 'Challenge', name: 'Feelings', on: false, words: [
    'Happy', 'Sad', 'Angry', 'Scared', 'Surprised', 'Bored', 'Jealous', 'Embarrassed', 'Nervous', 'Proud',
    'Confused', 'Excited', 'Shy', 'Grumpy', 'Disgusted', 'Exhausted', 'Lonely', 'Guilty', 'Hopeful', 'In love',
    'Relieved', 'Suspicious', 'Impatient', 'Silly', 'Shocked', 'Annoyed', 'Curious', 'Hangry', 'Starstruck',
    'Overwhelmed'] },
  { id: 'hard', cluster: 'Challenge', name: 'Tricky ideas', on: false, words: [
    'Time travel', 'Gravity', 'Déjà vu', 'Procrastination', 'Wi-Fi', 'Echo', 'Electricity', 'Jet lag',
    'Social media', 'Daydreaming', 'Sarcasm', 'Reflection in a mirror', 'Sleepwalking', 'Sunrise', 'Rainbow',
    'Earthquake', 'Evolution', 'Black hole', 'Online shopping', "Writer's block", 'Brain freeze',
    'Peer pressure', 'Autocorrect', 'Lost luggage', 'Buffering', 'Static electricity', 'Hiccups', 'Tornado',
    'Avalanche', 'Stage fright', 'Gossip', 'Traffic jam'] },
];
