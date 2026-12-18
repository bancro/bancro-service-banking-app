/** Select Option model */
export class SelectOption {

    id: number;
    name: string;
    code?: string;

    constructor(options: any[], code?: string) {
        this.id = options[0],
        this.name = options[1];
        this.code = code;
    }
}
