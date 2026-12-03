"""Gera a arte do jogo no ComfyUI local (Flux Schnell, na placa de vídeo) e recorta o fundo com o rembg.
Precisa do ComfyUI ligado em 127.0.0.1:8188.
Uso: python arte_ia/gerar.py            (gera o que ainda não existe em img/)
     python arte_ia/gerar.py tomate 12  (refaz só o tomate, com a semente 12)
As imagens brutas ficam em arte_ia/bruto/ (fora do git); as finais em img/<nome>.webp."""
import json, pathlib, shutil, sys, time, urllib.request

API = 'http://127.0.0.1:8188'
AQUI = pathlib.Path(__file__).parent
BRUTO, IMG = AQUI / 'bruto', AQUI.parent / 'img'

ESTILO = ('cute kawaii 3d render, soft clay toy look, smooth rounded shapes, pastel colors, '
          'soft studio lighting, children\'s mobile game asset, high quality')
ROSTO = 'with a tiny cute smiling face: two small black dot eyes and rosy pink cheeks'
SOZINHO = 'single object centered, isolated on a plain flat light beige background, whole object visible, no text, no letters'

def obj(o, rosto=True):
    return f'{o}, {ROSTO if rosto else ""}, {SOZINHO}, {ESTILO}'

def bicho(b):
    return (f'{b}, chibi proportions, big head, big shiny eyes, happy smile, upper body only, front view, arms down, '
            f'{SOZINHO}, {ESTILO}')

# nome: (prompt, largura, altura, recortar o fundo?)
PECAS = {
    'fundo': ('cozy pastel kitchen interior for a kids game, straight front view, cream walls with white tiles, '
              'a big window on the upper left showing blue sky, white clouds and green hills, '
              'a small shelf with pastel jars on the upper right, pink and mint details, '
              'a long empty cream countertop crossing the image at two thirds of the height, nothing on the counter, '
              'cream cabinets with round wooden knobs below the counter, no people, no animals, no text, ' + ESTILO,
              720, 1280, False),
    'morango': (obj('a strawberry'), 1024, 1024, True),
    'banana': (obj('a yellow banana'), 1024, 1024, True),
    'maca': (obj('a red apple with a green leaf'), 1024, 1024, True),
    'cenoura': (obj('a carrot with green leaves'), 1024, 1024, True),
    'tomate': (obj('a red tomato'), 1024, 1024, True),
    'batata': (obj('a potato'), 1024, 1024, True),
    'ovo': (obj('a white egg'), 1024, 1024, True),
    'leite': (obj('a small white and light blue milk carton, blank label'), 1024, 1024, True),
    'farinha': (obj('a small cream flour sack tied with a pink ribbon, blank'), 1024, 1024, True),
    'pao': (obj('a loaf of bread'), 1024, 1024, True),
    'queijo': (obj('a wedge of yellow cheese with holes'), 1024, 1024, True),
    'alface': (obj('a head of green lettuce'), 1024, 1024, True),
    'tigela': (obj('an empty pink ceramic mixing bowl, front view seen slightly from above'), 1024, 768, True),
    'panela': (obj('an empty pastel yellow cooking pot without lid, two small handles, front view seen slightly from above'), 1024, 768, True),
    'frigideira': (obj('an empty mint green frying pan with a wooden handle pointing right, seen slightly from above'), 1024, 768, True),
    'tabua': (obj('an empty wooden cutting board, seen slightly from above'), 1024, 768, True),
    'salada': (obj('a mint green bowl full of fruit salad with strawberries, banana slices and apple pieces'), 1024, 1024, True),
    'sopa': (obj('a pink bowl of orange vegetable soup with carrot pieces'), 1024, 1024, True),
    'panqueca': (obj('a stack of fluffy pancakes with syrup and butter on a white plate'), 1024, 1024, True),
    'sanduiche': (obj('a sandwich with cheese, lettuce and tomato'), 1024, 1024, True),
    'coelho': (bicho('a cute baby bunny character with white fur, long ears with pink inside, wearing a pink shirt'), 768, 1024, True),
    'gato': (bicho('a cute orange tabby kitten character wearing a light blue shirt'), 768, 1024, True),
    'urso': (bicho('a cute light brown teddy bear cub character wearing a pastel yellow shirt'), 768, 1024, True),
    # receitas das fases novas
    'laranja': (obj('an orange fruit with a green leaf'), 1024, 1024, True),
    'uva': (obj('a bunch of purple grapes'), 1024, 1024, True),
    'cogumelo': (obj('a mushroom with a red cap and white dots'), 1024, 1024, True),
    'massa': (obj('a round ball of pizza dough'), 1024, 1024, True),
    'liquidificador': (obj('an empty pastel pink blender jar without lid, seen from the front'), 768, 1024, True),
    'suco': (obj('a tall glass of orange juice with a straw and an orange slice'), 768, 1024, True),
    'omelete': (obj('a fluffy yellow omelette with tomato and cheese on a white plate'), 1024, 1024, True),
    'salada-verde': (obj('a white bowl of green salad with lettuce, tomato and carrot'), 1024, 1024, True),
    'milkshake': (obj('a strawberry banana milkshake in a tall glass with whipped cream and a straw'), 768, 1024, True),
    'espetinho': (obj('a fruit skewer with strawberries, grapes and banana slices on a small plate'), 1024, 1024, True),
    'pizza': (obj('a small round pizza with tomato sauce, melted cheese and mushrooms'), 1024, 1024, True),
    'cupcake': (obj('a cupcake with pink strawberry frosting and a strawberry on top'), 768, 1024, True),
    # fases 9 a 15
    'macarrao': (obj('a white bowl of spaghetti pasta with tomato sauce and grated cheese'), 1024, 1024, True),
    'pure': (obj('a white bowl of creamy mashed potatoes with a small piece of butter on top'), 1024, 1024, True),
    'misto': (obj('a toasted grilled cheese sandwich with tomato cut in half on a small plate'), 1024, 1024, True),
    'bolo': (obj('a slice of orange carrot cake with chocolate frosting on a small plate'), 1024, 1024, True),
    'torta': (obj('a small round apple pie with golden lattice crust on a plate'), 1024, 1024, True),
    # fases 15 a 19
    'arroz': (obj('a small sack of white rice grains'), 1024, 1024, True),
    'feijao': (obj('a small bowl of brown beans'), 1024, 1024, True),
    'chocolate': (obj('a bar of milk chocolate with one piece broken'), 1024, 1024, True),
    'milho': (obj('a yellow corn cob with green leaves'), 768, 1024, True),
    'acucar': (obj('a small pile of white sugar cubes on a pink plate'), 1024, 1024, True),
    'arroz-feijao': (obj('a white plate divided in half: left half white rice, right half dark brown beans in sauce, brazilian food'), 1024, 1024, True),
    'brigadeiro': (obj('a small plate with four round chocolate brigadeiro sweets with chocolate sprinkles'), 1024, 1024, True),
    'pipoca': (obj('a red and white striped popcorn bucket full of popcorn'), 768, 1024, True),
    'bolo-chocolate': (obj('a slice of chocolate cake with chocolate frosting on a small plate'), 1024, 1024, True),
    # lavar a louça
    'pia': (obj('an empty pastel mint kitchen sink basin seen from the front, without faucet', False), 1024, 768, True),
    'torneira': (obj('a shiny silver kitchen faucet with a round handle, side view, spout pointing down to the right', False), 768, 1024, True),
    'esponja': (obj('a yellow and green kitchen sponge'), 1024, 768, True),
    'prato-vazio': (obj('an empty round white plate seen from above at an angle', False), 1024, 768, True),
    'escorredor': (obj('an empty pastel pink dish drying rack', False), 1024, 768, True),
    'vaso': (obj('a small mint green vase with pink and white flowers', False), 768, 1024, True),
    'colher': (obj('a wooden spoon standing vertically', False), 512, 1024, True),
}

def gerar(prompt, w, h, semente, destino):
    g = {
        '1': {'class_type': 'CheckpointLoaderSimple', 'inputs': {'ckpt_name': 'flux1-schnell-fp8.safetensors'}},
        '2': {'class_type': 'CLIPTextEncode', 'inputs': {'text': prompt, 'clip': ['1', 1]}},
        '3': {'class_type': 'CLIPTextEncode', 'inputs': {'text': '', 'clip': ['1', 1]}},
        '4': {'class_type': 'EmptyLatentImage', 'inputs': {'width': w, 'height': h, 'batch_size': 1}},
        '5': {'class_type': 'KSampler', 'inputs': {'model': ['1', 0], 'positive': ['2', 0], 'negative': ['3', 0], 'latent_image': ['4', 0],
                                                  'seed': semente, 'steps': 4, 'cfg': 1.0, 'sampler_name': 'euler', 'scheduler': 'simple', 'denoise': 1.0}},
        '6': {'class_type': 'VAEDecode', 'inputs': {'samples': ['5', 0], 'vae': ['1', 2]}},
        '7': {'class_type': 'SaveImage', 'inputs': {'images': ['6', 0], 'filename_prefix': 'cozinha'}},
    }
    req = urllib.request.Request(API + '/prompt', json.dumps({'prompt': g}).encode(), {'Content-Type': 'application/json'})
    pid = json.load(urllib.request.urlopen(req))['prompt_id']
    for _ in range(600):  # até 10 min (a 1ª vez carrega o modelo)
        hist = json.load(urllib.request.urlopen(f'{API}/history/{pid}'))
        if pid in hist:
            st = hist[pid].get('status', {})
            assert st.get('status_str') != 'error', st
            img = hist[pid]['outputs']['7']['images'][0]
            q = f"filename={img['filename']}&subfolder={img['subfolder']}&type={img['type']}"
            with urllib.request.urlopen(f'{API}/view?{q}') as r, open(destino, 'wb') as f:
                shutil.copyfileobj(r, f)
            return
        time.sleep(1)
    sys.exit('demorou demais')

def recortar(origem, destino, sessao):
    import numpy as np
    from PIL import Image
    from rembg import remove
    im = Image.open(origem).convert('RGB')
    a = np.array(remove(im, session=sessao, only_mask=True))
    a[a < 30] = 0  # sombra fraquinha do fundo fica de fora
    ys, xs = np.nonzero(a > 40)
    assert len(xs) > 500, f'{origem}: nada recortado'
    m = 8
    caixa = (max(0, xs.min() - m), max(0, ys.min() - m), min(im.width, xs.max() + m), min(im.height, ys.max() + m))
    peca = Image.fromarray(np.dstack([np.array(im), a])).crop(caixa)
    peca.thumbnail((512, 512), Image.LANCZOS)
    peca.save(destino, 'WEBP', quality=88)

def main():
    BRUTO.mkdir(exist_ok=True); IMG.mkdir(exist_ok=True)
    so, semente = (sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 7) if len(sys.argv) > 1 else (None, 7)
    sessao = None
    for nome, (prompt, w, h, corta) in PECAS.items():
        destino = IMG / f'{nome}.webp'
        if so and nome != so or not so and destino.exists():
            continue
        bruto = BRUTO / f'{nome}.png'
        gerar(prompt, w, h, semente, bruto)
        if corta:
            if sessao is None:
                from rembg import new_session
                sessao = new_session('isnet-general-use')
            recortar(bruto, destino, sessao)
        else:
            from PIL import Image
            Image.open(bruto).convert('RGB').save(destino, 'WEBP', quality=85)
        print('ok', nome, flush=True)

if __name__ == '__main__':
    main()
