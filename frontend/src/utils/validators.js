export function validarEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
export function validarSenha(password) {
    return /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/.test(password);
}
export function validarCPF(value) {
    const cpf = value.replace(/\D/g, "");
    if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf))
        return false;
    let sum = 0;
    for (let index = 0; index < 9; index += 1)
        sum += Number(cpf[index]) * (10 - index);
    let digit = (sum * 10) % 11;
    if (digit === 10)
        digit = 0;
    if (digit !== Number(cpf[9]))
        return false;
    sum = 0;
    for (let index = 0; index < 10; index += 1)
        sum += Number(cpf[index]) * (11 - index);
    digit = (sum * 10) % 11;
    if (digit === 10)
        digit = 0;
    return digit === Number(cpf[10]);
}
