/* Still Light · words the capture parser knows */
(function () {
  'use strict';
  var SL = window.SL = window.SL || {};
  SL.LEX = {
    grocery: ('milk oat almond soy eggs egg bread butter cheese yogurt yoghurt cream coffee tea sugar flour rice pasta noodles cereal oats granola honey jam ' +
      'apples apple bananas banana oranges orange lemons lemon limes lime grapes berries strawberries blueberries raspberries avocado avocados tomatoes tomato potatoes potato onions onion garlic ginger carrots carrot celery cucumber lettuce spinach kale broccoli cauliflower peppers pepper mushrooms mushroom zucchini corn peas beans lentils chickpeas tofu ' +
      'chicken beef pork bacon sausage sausages ham turkey fish salmon tuna shrimp steak mince ' +
      'salt oil olive vinegar mustard ketchup mayo mayonnaise salsa hummus soup stock broth spices cinnamon basil parsley cilantro mint ' +
      'chips crackers cookies biscuits chocolate snacks nuts almonds peanuts popcorn icecream juice soda water wine beer seltzer ' +
      'toothpaste shampoo conditioner soap detergent tissues napkins foil sponges batteries diapers wipes deodorant razors floss sunscreen bleach ' +
      'cat dog food litter treats paper towels toilet trash bags dish laundry frozen pizza tortillas bagels muffins waffles syrup peanut jelly tahini coconut sour dough bun buns rolls wraps pita naan sauce cans canned fresh whole skim greek plain brown white red green sweet baby hand body kitchen roll rolls').split(' '),
    bill: 'rent bill insurance internet wifi phone electric electricity gas water subscription loan tuition netflix spotify gym mortgage utilities hulu icloud storage membership daycare childcare'.split(' ')
  };
})();
