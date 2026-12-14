const { ErroApp } = require('../utils/ErroApp');

const TAMANHO_MAXIMO = 400 * 1024;

class FotoDTO {
    constructor({ foto } = {}) {
        this.foto = foto ?? null;
    }

    static validar(dados) {
        const dto = new FotoDTO(dados);
        if (dto.foto !== null && !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(dto.foto)) {
            throw new ErroApp('envie uma imagem jpg, png ou webp.');
        }
        if (dto.foto && dto.foto.length > TAMANHO_MAXIMO) throw new ErroApp('a foto ficou grande demais. tente outra imagem.');
        return dto;
    }
}

module.exports = { FotoDTO };
