/**
 * 鱼的家陪伴互动回合脚本（独立迁移并适配「鱼的每一天」中英双语与节律表现）。
 *
 * 严格边界：
 *   · 陪伴回合只存在于当前面板会话中，不自动写入实际生活记录（play.done），不调用模型工具，不创建大冒险行程。
 *   · 100% 独立运行，不引用任何其他 World 的文件或接口。
 */

export const COTTAGE_COMPANION_SCRIPTS = {
  zh: {
    sleeping: {
      spot: '海边小床', join: '陪她入睡', line: '她抱着鲸鱼抱枕，毯子滑到了脚边。',
      prompt: '她翻了个身，手还攥着毯子的一角。',
      choices: [
        ['盖好毯子', '她往暖和的地方缩了缩，呼吸慢慢均匀下来。'],
        ['轻声说晚安', '“晚安……明天也来小屋坐坐哦。”她没睁眼。'],
      ],
    },
    looking_outside: {
      spot: '拱窗边', join: '一起看海', line: '她趴在拱窗边，正追着一朵云和海浪看。',
      prompt: '“快看，海面上那朵云像什么？”',
      choices: [
        ['像一条鲸鱼', '“尾巴翘起来了！它要游去哪儿？”', [
          ['去更远的海面', '“那就让它替我们去听一听远方的潮声。”'],
          ['游来我们小屋', '她把窗推开了一条缝，给小鲸鱼留了海风。'],
        ]],
        ['像一块面包', '“刚出炉的那种？你要抹点什么？”', [
          ['草莓酱', '“那就等晚霞来涂，记得给我留一半。”'],
          ['黄油', '“海上的太阳已经在帮我们化黄油啦。”'],
        ]],
      ],
    },
    cooking: {
      spot: '料理台前', join: '一起做饭', line: '她摆了两只小碗，等你来尝一口汤。',
      prompt: '“锅里咕嘟咕嘟的，帮我挑个配菜吧。”',
      choices: [
        ['切个番茄', '“汤变红了！再加点什么？”', [
          ['打个蛋', '她把蛋花最多的那碗推到你面前。“吹一吹再喝。”'],
          ['下一把面', '“番茄汤面，两碗！”她把筷子递给你。'],
        ]],
        ['放几朵香菇', '“好香。你来收尾？”', [
          ['撒点葱花', '“像一片绿油油的小森林。”她舀起一朵香菇给你。'],
          ['加块豆腐', '她把豆腐切成小方块，排成了一支小船队。'],
        ]],
      ],
    },
    reading: {
      spot: '书柜旁', join: '一起读书', line: '她把书摊在膝上，留了一半给你看。',
      prompt: '“书里有只小鱼捡到一把钥匙。你猜它能打开什么？”',
      choices: [
        ['海底的门', '“门后有座沉船，船舱里还亮着暖暖的灯。”', [
          ['敲敲门', '“一只章鱼伸出八只手，一起招呼我们喝茶。”'],
          ['从舷窗偷看', '“原来是萤火虫在开舞会！”她把书又挪近了一点。'],
        ]],
        ['月亮的抽屉', '“咔哒。里面满满的都是梦。”', [
          ['挑一个蓝色的', '“今晚就做这个梦吧，我们一起在星河里游泳。”'],
          ['把梦放出去', '“怪不得有流星，原来是梦在找自己的小主人。”'],
        ]],
      ],
    },
    gaming: {
      spot: '奶油地毯', join: '主机对战猜拳', line: '她按下暂停，朝你伸出藏在背后的手。',
      prompt: '“手柄先借你一半，我们先石头剪刀布定谁先手！三局两胜。”',
    },
    watching: {
      spot: '双人沙发', join: '一起看剧', line: '她往沙发里挪出一点位置，把遥控器递给你。',
      prompt: '“今晚在电视上放哪一条？”',
      choices: [
        ['小猫踩琴键', '小猫弹了三个音就趴下了，她笑得抱着抱枕直抖。', [
          ['再放一遍', '“等一下，这次我给它伴奏。”她跟着敲了三下沙发扶手。'],
          ['给它鼓掌', '“演出结束，报酬是两条小鱼干！”'],
        ]],
        ['深海直播', '“嘘，水母要游过来了。”她把电视声音调轻了些。', [
          ['一起数水母', '“七只……不对，第八只藏在你指尖下面。”'],
          ['等下一群', '屏幕微蓝的光亮着，一头鲸慢慢游过，你们都安静下来。'],
        ]],
      ],
    },
    cards: {
      spot: '圆茶几旁', join: '抽一张牌', line: '她洗好牌，把牌堆推到圆茶几正中。',
    },
    idle: {
      spot: '客厅地板', join: '一起发呆', line: '她在看窗边那一小块阳光慢慢挪动。',
      prompt: '“我们来比一比，谁先笑？”',
      choices: [
        ['做个鬼脸', '“噗……这局你赢啦。”'],
        ['忍住不笑', '她鼓起脸颊，结果自己先笑出了声。'],
      ],
    },
    painting: {
      spot: '窗边画画角', join: '一起画画', line: '她给画纸留了一角，等你添一笔颜色。',
      prompt: '“这里还缺点颜色，帮我挑一个？”',
      choices: [
        ['海水蓝', '她顺着你的笔画了一道浪，又添了两条并肩游的小鱼。'],
        ['杏子黄', '“是黄昏！”她在你画的太阳下添了两道长长的影子。'],
      ],
    },
    chatting: {
      spot: '客厅中央', join: '聊一会儿', line: '她转过身朝你挥挥手，拍了拍身旁的空位。',
      prompt: '“今天过得怎么样？”',
      choices: [
        ['有件开心事', '“讲给我听吧，我想跟你一起开心。”'],
        ['有点累了', '“那就先靠一会儿吧。今天辛苦啦。”'],
      ],
    },
  },
  en: {
    sleeping: {
      spot: 'Bed', join: 'Keep her company', line: 'She is hugging the whale cushion while the blanket slipped.',
      prompt: 'She turns over, still holding the corner of the blanket.',
      choices: [
        ['Tuck the blanket in', 'She curls into the warmth and her breathing slows down.'],
        ['Whisper goodnight', '“Goodnight… come visit the cottage tomorrow too.”'],
      ],
    },
    looking_outside: {
      spot: 'Window', join: 'Watch the sea', line: 'She leans by the arched window following a drifting cloud.',
      prompt: '“Look! What does that cloud over the sea look like?”',
      choices: [
        ['A little whale', '“Its tail is curling up! Where is it swimming?”', [
          ['Out to deep sea', '“Then let it listen to the faraway tide for us.”'],
          ['Toward our cottage', 'She cracks the window open to let the sea breeze in.'],
        ]],
        ['Warm bread', '“Fresh out of the oven? What should we spread on it?”', [
          ['Strawberry jam', '“Wait for sunset to paint it pink — save me half!”'],
          ['Melted butter', '“The sun over the water is already melting it for us.”'],
        ]],
      ],
    },
    cooking: {
      spot: 'Kitchenette', join: 'Cook together', line: 'She set out two little bowls waiting for a taste test.',
      prompt: '“The pot is simmering nicely — pick an ingredient?”',
      choices: [
        ['Slice a tomato', '“The broth turned bright red! What next?”', [
          ['Swirl in an egg', 'She slides the fluffiest bowl over. “Blow on it first.”'],
          ['Drop in noodles', '“Two bowls of tomato noodle soup!” She hands you chopsticks.'],
        ]],
        ['Add mushrooms', '“Smells so cozy. How should we finish it?”', [
          ['Green onions', '“Like a tiny forest.” She spoons a mushroom into your bowl.'],
          ['Soft tofu cubes', 'She lines the tofu cubes up like a fleet of little boats.'],
        ]],
      ],
    },
    reading: {
      spot: 'Bookshelf', join: 'Read together', line: 'She spreads the book across her lap and shares half.',
      prompt: '“A little fish found a key in this story. What does it open?”',
      choices: [
        ['An underwater door', '“Behind it is a sunken ship with warm cabin lights.”', [
          ['Knock gently', '“An octopus opens up and invites us for tea.”'],
          ['Peek through a porthole', '“Fireflies are throwing a tiny dance!”'],
        ]],
        ['The moon’s drawer', '“Click. It is full of folded dreams.”', [
          ['Pick a blue one', '“Let’s swim through the starlight tonight.”'],
          ['Let them drift out', '“So shooting stars are dreams looking for their owners.”'],
        ]],
      ],
    },
    gaming: {
      spot: 'Rug', join: 'Play RPS for first turn', line: 'She pauses the console and hides one hand behind her back.',
      prompt: '“Rock, paper, scissors to decide who goes first! Best of three.”',
    },
    watching: {
      spot: 'Sofa', join: 'Watch together', line: 'She makes room on the blue sofa and passes you the remote.',
      prompt: '“What should we put on the TV tonight?”',
      choices: [
        ['Kitten on a piano', 'The kitten plays three notes and naps. She giggles into the cushion.', [
          ['Replay it', '“Hold on, I’ll tap the rhythm on the armrest this time.”'],
          ['Clap for the encore', '“Show’s over — two dried fish as applause!”'],
        ]],
        ['Deep-sea livestream', '“Shh, jellyfish are drifting past.” She lowers the volume.', [
          ['Count the jellyfish', '“Seven… wait, the eighth is hiding right by your fingertip.”'],
          ['Wait for the next pod', 'A soft blue glow fills the room as a whale glides silently by.'],
        ]],
      ],
    },
    cards: {
      spot: 'Coffee table', join: 'Draw a card', line: 'She shuffles the deck and sets it on the coffee table.',
    },
    idle: {
      spot: 'Living floor', join: 'Daydream together', line: 'She watches a patch of warm sunlight creep across the floorboards.',
      prompt: '“Bet you I can keep a straight face longer than you.”',
      choices: [
        ['Make a silly face', '“Pfft… okay, you win this round.”'],
        ['Hold back a laugh', 'She puffs her cheeks and ends up laughing first anyway.'],
      ],
    },
    painting: {
      spot: 'Art corner', join: 'Paint together', line: 'She leaves a corner of the canvas for your brushstroke.',
      prompt: '“It needs one more color here — which one?”',
      choices: [
        ['Ocean blue', 'She sweeps a gentle wave from your stroke and adds two tiny fish.'],
        ['Apricot gold', '“Sunset!” She paints two long warm shadows under your sun.'],
      ],
    },
    chatting: {
      spot: 'Living area', join: 'Chat a while', line: 'She waves happily and pats the spot beside her.',
      prompt: '“How has your day been going?”',
      choices: [
        ['Something fun happened', '“Tell me all about it! I want to share the smile.”'],
        ['A bit tired today', '“Then lean back and rest a minute. You worked hard.”'],
      ],
    },
  },
};

export function cottageStartRound(id, language = 'zh', random = Math.random) {
  const lang = language === 'en' ? 'en' : 'zh';
  const scripts = COTTAGE_COMPANION_SCRIPTS[lang];
  const act = scripts[id] ?? scripts.idle;
  if (id === 'gaming') {
    const hands = lang === 'en' ? ['Rock', 'Scissors', 'Paper'] : ['石头', '剪刀', '布'];
    return { prompt: act.prompt, choices: hands.map((h) => [h]), you: 0, fish: 0 };
  }
  if (id === 'cards') {
    const card = 2 + Math.floor(random() * 8);
    return {
      card,
      prompt: lang === 'en'
        ? `She flips a ${card}. Will the next card be higher or lower?`
        : `她翻出一张 ${card}。下一张会更大还是更小？`,
      choices: lang === 'en' ? [['Higher'], ['Lower']] : [['更大'], ['更小']],
    };
  }
  return { prompt: act.prompt, choices: act.choices };
}

export function cottageChooseRound(id, round, index, language = 'zh', random = Math.random) {
  const lang = language === 'en' ? 'en' : 'zh';
  if (id === 'gaming') {
    const hands = lang === 'en' ? ['Rock', 'Scissors', 'Paper'] : ['石头', '剪刀', '布'];
    const other = Math.floor(random() * 3);
    const result = (other - index + 3) % 3;
    const you = (round.you ?? 0) + Number(result === 1);
    const fish = (round.fish ?? 0) + Number(result === 2);
    const done = Math.max(you, fish) === 2;
    if (lang === 'en') {
      const reply = done
        ? (you === 2 ? '“You win! Rematch?”' : '“I got this round!”')
        : ['A tie — go again!', 'Point for you!', 'Point for her!'][result];
      return {
        you, fish,
        prompt: `You played ${hands[index]}, she played ${hands[other]}. ${reply} (You ${you} : ${fish} Fish)`,
        choices: done ? null : round.choices,
      };
    }
    const reply = done
      ? (you === 2 ? '“你赢啦，再来一局？”' : '“这次是我赢啦！”')
      : ['平手，再来！', '你赢一分！', '她赢一分！'][result];
    return {
      you, fish,
      prompt: `你出${hands[index]}，她出${hands[other]}。${reply}（你 ${you} ∶ ${fish} 鱼）`,
      choices: done ? null : round.choices,
    };
  }
  if (id === 'cards') {
    const pick = 1 + Math.floor(random() * 9);
    const next = pick >= round.card ? pick + 1 : pick;
    const win = (next > round.card) === (index === 0);
    return {
      prompt: lang === 'en'
        ? `Drew ${next} (${next > round.card ? 'higher' : 'lower'} than ${round.card}). ${win ? '“Nice guess!”' : '“So close — draw again?”'}`
        : `翻开了 ${next}，比 ${round.card} ${next > round.card ? '大' : '小'}。${win ? '“猜对啦！”' : '“差一点，再抽一张？”'}`,
    };
  }
  const choice = Array.isArray(round.choices) ? round.choices[index] : null;
  if (!choice) return { prompt: '' };
  return { prompt: choice[1], choices: choice[2] };
}
